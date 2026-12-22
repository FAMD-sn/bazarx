import type { Server } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { checkChatRateLimit } from './auth.ts';
import { createId, db } from './db.ts';
import type { ChatMessage } from './types.ts';

interface AuthedSocket extends WebSocket {
  userId?: string;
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

export interface ChatWsOptions {
  onChatMessage?: (info: {
    recipientId: string;
    senderName: string;
    preview: string;
    conversationId: string;
    recipientOnline: boolean;
  }) => void;
}

export function attachChatWebSocket(server: Server, opts?: ChatWsOptions) {
  const wss = new WebSocketServer({ server, path: '/ws/chat' });
  const clients = new Set<AuthedSocket>();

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

  wss.on('connection', (rawSocket) => {
    const ws = rawSocket as AuthedSocket;
    ws.rooms = new Set();
    clients.add(ws);

    ws.on('message', (buffer) => {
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
          ws.send(JSON.stringify({ type: 'auth_error', error: 'Unauthorized' }));
          ws.close();
          return;
        }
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

      if (type === 'send_message') {
        if (!checkChatRateLimit(ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'Rate limit exceeded' }));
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

        const recipientId = conv.buyerId === ws.userId ? conv.sellerId : conv.buyerId;
        const recipient = db.data.users.find((u) => u.id === recipientId);
        if (recipient?.blockedUserIds.includes(ws.userId)) {
          ws.send(JSON.stringify({ type: 'error', error: 'You cannot message this user' }));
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
          createdAt: new Date().toISOString(),
        };

        db.data.messages.push(created);
        conv.lastMessageAt = created.createdAt;
        conv.lastMessagePreview = text ? text.slice(0, 80) : '[Image]';
        if (conv.buyerId === ws.userId) {
          conv.sellerUnread += 1;
        } else {
          conv.buyerUnread += 1;
        }
        db.save();

        ws.rooms.add(conv.id);
        broadcastToRoom(conv.id, { type: 'new_message', message: created });
        sendToUser(recipientId, {
          type: 'conversation_updated',
          conversation: conv,
        });
        sendToUser(ws.userId, {
          type: 'conversation_updated',
          conversation: conv,
        });
        if (opts?.onChatMessage) {
          const sender = db.data.users.find((u) => u.id === ws.userId);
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
        db.save();
        sendToUser(ws.userId, { type: 'conversation_updated', conversation: conv });
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });
  });

  return { broadcastToRoom, sendToUser };
}
