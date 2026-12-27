import type { Server } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { checkChatRateLimit } from './auth.ts';
import { createId, db } from './db.ts';
import { normalizeTelegramUrl } from './localModeration.ts';
import type { ChatMessage, Conversation } from './types.ts';

interface AuthedSocket extends WebSocket {
  userId?: string;
  isAlive?: boolean;
  rooms: Set<string>;
}

const MAX_IMAGE_DATA_URL_LEN = 380_000; // ~280KB base64 compressed image

function isAllowedImageDataUrl(value: string): boolean {
  return (
    value.startsWith('data:image/jpeg;base64,') ||
    value.startsWith('data:image/png;base64,') ||
    value.startsWith('data:image/webp;base64,')
  );
}

export function serializeConversationPayload(c: Conversation, viewerUserId: string) {
  const store = db.data.stores.find((s) => s.id === c.storeId);
  const product = c.productId
    ? db.data.products.find((p) => p.id === c.productId)
    : undefined;
  const buyer = db.data.users.find((u) => u.id === c.buyerId);
  const seller = db.data.users.find((u) => u.id === c.sellerId);
  const isSellerViewer = viewerUserId === c.sellerId;

  const buyerPhone = buyer?.telegramPhone || buyer?.phone || null;
  const buyerUsername = buyer?.telegramUsername || null;

  return {
    ...c,
    store: store
      ? { id: store.id, name: store.name, slug: store.slug, contacts: store.contacts }
      : null,
    product: product
      ? {
          id: product.id,
          slug: product.slug,
          sku: product.sku,
          titles: product.translations,
          image: product.images?.[0] || null,
          price: product.price,
          currency: product.currency,
        }
      : null,
    buyerName: buyer?.name || 'Покупатель',
    sellerName: seller?.name || store?.name || 'Продавец',
    buyerContact: isSellerViewer
      ? {
          verified: Boolean(buyer?.telegramVerified),
          phone: buyerPhone,
          username: buyerUsername,
          country: buyer?.telegramCountry || null,
          telegramUrl: normalizeTelegramUrl(buyerUsername || buyerPhone || undefined) || null,
        }
      : undefined,
  };
}

export interface ChatWsOptions {
  allowedOrigins?: Set<string>;
  onChatMessage?: (info: {
    recipientId: string;
    senderName: string;
    preview: string;
    conversationId: string;
    recipientOnline: boolean;
  }) => void;
}

const MAX_CONNECTIONS_PER_USER = 5;
const AUTH_TIMEOUT_MS = 10_000;
const HEARTBEAT_INTERVAL_MS = 45_000;

export function attachChatWebSocket(server: Server, opts?: ChatWsOptions) {
  const wss = new WebSocketServer({
    server,
    path: '/ws/chat',
    maxPayload: 512 * 1024, // 512 KB cap to prevent memory exhaustion
    perMessageDeflate: false, // Avoid zlib CPU spikes on low-resource hosts
    verifyClient: (info, done) => {
      const origin = info.origin?.trim().replace(/\/+$/, '');
      if (!origin || !opts?.allowedOrigins || opts.allowedOrigins.size === 0) {
        done(true);
        return;
      }
      if (opts.allowedOrigins.has(origin)) {
        done(true);
      } else {
        done(false, 403, 'Origin not allowed');
      }
    },
  });
  const clients = new Set<AuthedSocket>();

  const heartbeat = setInterval(() => {
    for (const client of clients) {
      if (client.isAlive === false) {
        clients.delete(client);
        client.terminate();
        continue;
      }
      client.isAlive = false;
      try {
        client.ping();
      } catch {
        clients.delete(client);
        client.terminate();
      }
    }
  }, HEARTBEAT_INTERVAL_MS);
  heartbeat.unref?.();

  wss.on('close', () => {
    clearInterval(heartbeat);
  });

  function isUserOnline(userId: string): boolean {
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN && client.userId === userId) {
        return true;
      }
    }
    return false;
  }

  function broadcastToRoom(roomId: string, payload: unknown) {
    const encoded = JSON.stringify(payload);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN && client.rooms.has(roomId)) {
        client.send(encoded);
      }
    }
  }

  function sendToUser(userId: string, payload: unknown) {
    const encoded = JSON.stringify(payload);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN && client.userId === userId) {
        client.send(encoded);
      }
    }
  }

  function purgeAckedMessages(conversationId: string, messageIds: string[], ackUserId: string) {
    const conv = db.data.conversations.find((c) => c.id === conversationId);
    if (!conv || (conv.buyerId !== ackUserId && conv.sellerId !== ackUserId)) return;
    if (!Array.isArray(messageIds) || messageIds.length === 0) return;

    const idSet = new Set(messageIds.slice(0, 200).map((x) => String(x)));
    const isBuyer = conv.buyerId === ackUserId;
    const purgedIds: string[] = [];
    let modified = false;

    for (const m of db.data.messages) {
      if (m.conversationId !== conversationId || !idSet.has(m.id)) continue;
      if (isBuyer && !m.deliveredToBuyer) {
        m.deliveredToBuyer = true;
        modified = true;
      } else if (!isBuyer && !m.deliveredToSeller) {
        m.deliveredToSeller = true;
        modified = true;
      }
      if (m.deliveredToBuyer && m.deliveredToSeller) {
        purgedIds.push(m.id);
      }
    }

    if (purgedIds.length > 0) {
      const purgeSet = new Set(purgedIds);
      db.data.messages = db.data.messages.filter((m) => !purgeSet.has(m.id));
      modified = true;
      broadcastToRoom(conversationId, {
        type: 'messages_purged',
        conversationId,
        messageIds: purgedIds,
      });
    }

    if (modified) {
      db.saveLazy(2000);
    }
  }

  wss.on('connection', (rawSocket) => {
    const ws = rawSocket as AuthedSocket;
    ws.rooms = new Set();
    ws.isAlive = true;
    clients.add(ws);

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    const authTimer = setTimeout(() => {
      if (!ws.userId) {
        clients.delete(ws);
        try {
          ws.close(4001, 'Auth timeout');
        } catch {
          ws.terminate();
        }
      }
    }, AUTH_TIMEOUT_MS);
    authTimer.unref?.();

    ws.on('message', (buffer) => {
      ws.isAlive = true;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(buffer.toString()) as Record<string, unknown>;
      } catch {
        ws.send(JSON.stringify({ type: 'error', error: 'Invalid JSON frame' }));
        return;
      }

      const type = String(msg.type || '');

      if (type === 'auth') {
        const token = typeof msg.token === 'string' ? msg.token : '';
        const user = db.getUserByToken(token);
        if (!user) {
          clearTimeout(authTimer);
          ws.send(JSON.stringify({ type: 'auth_error', error: 'Unauthorized' }));
          ws.close();
          return;
        }
        // Cap concurrent sockets per user to prevent resource exhaustion
        let existingCount = 0;
        for (const c of clients) {
          if (c !== ws && c.userId === user.id && c.readyState === WebSocket.OPEN) {
            existingCount += 1;
          }
        }
        if (existingCount >= MAX_CONNECTIONS_PER_USER) {
          clearTimeout(authTimer);
          ws.send(JSON.stringify({ type: 'error', error: 'Too many active sessions' }));
          ws.close(4002, 'Too many connections');
          return;
        }
        clearTimeout(authTimer);
        ws.userId = user.id;
        // Join all conversations belonging to this user
        for (const c of db.data.conversations) {
          if (c.buyerId === user.id || c.sellerId === user.id) {
            ws.rooms.add(c.id);
          }
        }
        ws.send(JSON.stringify({ type: 'auth_ok', userId: user.id }));
        return;
      }

      if (!ws.userId) {
        ws.send(JSON.stringify({ type: 'error', error: 'Authenticate first' }));
        return;
      }

      if (type === 'join_room') {
        const conversationId = String(msg.conversationId || '');
        const conv = db.data.conversations.find((c) => c.id === conversationId);
        if (!conv || (conv.buyerId !== ws.userId && conv.sellerId !== ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'Conversation access denied' }));
          return;
        }
        ws.rooms.add(conv.id);
        ws.send(JSON.stringify({ type: 'joined', conversationId: conv.id }));
        return;
      }

      if (type === 'ack_delivered') {
        const conversationId = String(msg.conversationId || '');
        const ids = Array.isArray(msg.messageIds)
          ? msg.messageIds.map((v) => String(v)).filter(Boolean)
          : [];
        purgeAckedMessages(conversationId, ids, ws.userId);
        return;
      }

      if (type === 'send_message') {
        if (!checkChatRateLimit(ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'Слишком много сообщений. Подождите минуту.' }));
          return;
        }
        const conversationId = String(msg.conversationId || '');
        const text = String(msg.text || '').trim().slice(0, 2000);
        const clientTempId =
          typeof msg.clientTempId === 'string' ? msg.clientTempId.slice(0, 64) : undefined;
        const imageDataUrl =
          typeof msg.imageDataUrl === 'string' ? msg.imageDataUrl : undefined;

        if (!text && !imageDataUrl) {
          ws.send(JSON.stringify({ type: 'error', error: 'Empty message' }));
          return;
        }
        if (imageDataUrl) {
          if (imageDataUrl.length > MAX_IMAGE_DATA_URL_LEN || !isAllowedImageDataUrl(imageDataUrl)) {
            ws.send(JSON.stringify({ type: 'error', error: 'Invalid or oversized image' }));
            return;
          }
        }

        const conv = db.data.conversations.find((c) => c.id === conversationId);
        if (!conv || (conv.buyerId !== ws.userId && conv.sellerId !== ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'Conversation access denied' }));
          return;
        }

        const sender = db.data.users.find((u) => u.id === ws.userId);
        // Require Telegram bot verification for buyers before sending messages
        if (conv.buyerId === ws.userId && !sender?.telegramVerified) {
          ws.send(
            JSON.stringify({
              type: 'error',
              code: 'TELEGRAM_VERIFICATION_REQUIRED',
              error: 'Для отправки сообщений подтвердите свой Telegram через бота.',
            })
          );
          return;
        }

        const recipientId = conv.buyerId === ws.userId ? conv.sellerId : conv.buyerId;
        const recipient = db.data.users.find((u) => u.id === recipientId);
        if (recipient?.blockedUserIds.includes(ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'Вы не можете писать этому пользователю.' }));
          return;
        }

        // Idempotency guard via clientTempId
        if (clientTempId) {
          const existing = db.data.messages.find(
            (m) => m.conversationId === conv.id && m.clientTempId === clientTempId
          );
          if (existing) {
            ws.send(JSON.stringify({ type: 'message_ack', message: existing }));
            return;
          }
        }

        const created: ChatMessage = {
          id: createId('msg'),
          conversationId: conv.id,
          senderId: ws.userId,
          clientTempId,
          text,
          imageDataUrl,
          deliveredToBuyer: conv.buyerId === ws.userId,
          deliveredToSeller: conv.sellerId === ws.userId,
          createdAt: new Date().toISOString(),
        };

        db.data.messages.push(created);
        conv.lastMessageAt = created.createdAt;
        conv.lastMessagePreview = text ? text.slice(0, 80) : '[Фото]';
        if (conv.buyerId === ws.userId) {
          conv.sellerUnread += 1;
        } else {
          conv.buyerUnread += 1;
        }
        // Delay Firestore write slightly: if the recipient is online right now,
        // both sides will ack & purge this message within ~100ms (zero DB bloat!)
        db.saveLazy(3000);

        ws.rooms.add(conv.id);
        broadcastToRoom(conv.id, { type: 'new_message', message: created });
        sendToUser(recipientId, {
          type: 'conversation_updated',
          conversation: serializeConversationPayload(conv, recipientId),
        });
        sendToUser(ws.userId, {
          type: 'conversation_updated',
          conversation: serializeConversationPayload(conv, ws.userId),
        });
        if (opts?.onChatMessage) {
          opts.onChatMessage({
            recipientId,
            senderName: sender?.name || 'BAZARX',
            preview: created.text ? created.text.slice(0, 120) : 'Отправлено фото',
            conversationId: conv.id,
            recipientOnline: isUserOnline(recipientId),
          });
        }
        return;
      }

      if (type === 'mark_read') {
        const conversationId = String(msg.conversationId || '');
        const conv = db.data.conversations.find((c) => c.id === conversationId);
        if (!conv || (conv.buyerId !== ws.userId && conv.sellerId !== ws.userId)) return;
        if (conv.buyerId === ws.userId) conv.buyerUnread = 0;
        else conv.sellerUnread = 0;
        db.saveLazy(2000);
        sendToUser(ws.userId, {
          type: 'conversation_updated',
          conversation: serializeConversationPayload(conv, ws.userId),
        });
      }
    });

    ws.on('close', () => {
      clearTimeout(authTimer);
      clients.delete(ws);
    });
  });

  return { broadcastToRoom, sendToUser };
}
