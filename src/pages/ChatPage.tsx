import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  BadgeCheck,
  Check,
  CheckCheck,
  ChevronLeft,
  Copy,
  ImagePlus,
  Lock,
  Phone,
  Send,
  Trash2,
  X,
} from '../components/BazarIcons';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { TelegramPlaneIcon } from '../components/MarketplaceIcons';
import { TelegramVerifyCard } from '../components/TelegramVerifyCard';
import { wsUrl } from '../lib/api';
import { useApp } from '../lib/appContext';
import {
  type CachedChatMessage,
  clearCachedConversation,
  loadCachedMessages,
  markCachedMessagesPurged,
  mergeChatMessages,
  saveCachedMessages,
} from '../lib/chatCache';
import { formatMoney, t } from '../lib/i18n';
import { compressImageToDataUrl } from '../lib/media';
import { getProductPath } from '../lib/slug';
import type { CurrencyCode } from '../lib/types';

interface BuyerContact {
  verified: boolean;
  phone: string | null;
  username: string | null;
  country: 'TJ' | 'UZ' | null;
  telegramUrl: string | null;
}

interface ConversationItem {
  id: string;
  buyerId: string;
  sellerId: string;
  storeId: string;
  productId?: string;
  lastMessageAt: string;
  lastMessagePreview: string;
  buyerUnread: number;
  sellerUnread: number;
  buyerName: string;
  sellerName: string;
  buyerContact?: BuyerContact;
  store: { id: string; name: string; slug: string } | null;
  product: {
    id: string;
    slug: string;
    sku: string;
    image?: string | null;
    price?: number;
    currency?: CurrencyCode;
  } | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BX';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatListTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString([], { day: '2-digit', month: '2-digit' });
}

export function ChatPage() {
  const { user, token, locale, apiFetch, refreshUser, toast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('conversation') || '';
  const pendingStoreId = searchParams.get('store') || '';
  const pendingProductId = searchParams.get('product') || '';
  const initialPrefill = searchParams.get('text') || '';

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [messages, setMessages] = useState<CachedChatMessage[]>([]);
  const [draft, setDraft] = useState(initialPrefill);
  const [wsConnected, setWsConnected] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [openingPending, setOpeningPending] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const activeIdRef = useRef<string>(activeId);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptRef = useRef(0);
  const unmountedRef = useRef(false);

  activeIdRef.current = activeId;

  useEffect(() => {
    const incomingText = searchParams.get('text');
    if (incomingText) setDraft(incomingText);
  }, [searchParams]);

  const scrollToBottom = useCallback((smooth = true) => {
    window.setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
    }, 30);
  }, []);

  // Lock body scroll on mobile when viewing an active full-screen thread
  useEffect(() => {
    if (!activeId) return;
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    if (!isMobile) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [activeId]);

  const quickReplies = [
    t(locale, 'chatQuick1'),
    t(locale, 'chatQuick2'),
    t(locale, 'chatQuick3'),
  ];

  const loadConversations = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch<{ items: ConversationItem[] }>('/api/conversations');
      setConversations(res.items || []);
      if (!activeIdRef.current && !pendingStoreId && res.items?.[0] && window.innerWidth >= 768) {
        setSearchParams({ conversation: res.items[0].id }, { replace: true });
      }
    } catch {
      // Non-fatal
    }
  }, [user, apiFetch, pendingStoreId, setSearchParams]);

  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  // If user came from ProductPage before Telegram verification and just got verified, open conversation automatically
  const tryOpenPendingConversation = useCallback(async () => {
    if (!user || !user.telegramVerified || !pendingStoreId || openingPending) return;
    setOpeningPending(true);
    try {
      const res = await apiFetch<{ conversation: ConversationItem }>('/api/conversations', {
        method: 'POST',
        body: JSON.stringify({
          storeId: pendingStoreId,
          productId: pendingProductId || undefined,
        }),
      });
      await loadConversations();
      const nextParams = new URLSearchParams();
      nextParams.set('conversation', res.conversation.id);
      if (draft) nextParams.set('text', draft);
      setSearchParams(nextParams, { replace: true });
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось открыть чат', 'error');
    } finally {
      setOpeningPending(false);
    }
  }, [user, pendingStoreId, pendingProductId, openingPending, apiFetch, loadConversations, draft, setSearchParams, toast]);

  useEffect(() => {
    if (user?.telegramVerified && pendingStoreId && !activeId) {
      void tryOpenPendingConversation();
    }
  }, [user?.telegramVerified, pendingStoreId, activeId, tryOpenPendingConversation]);

  const sendDeliveryAck = useCallback(
    async (conversationId: string, messageIds: string[]) => {
      if (!conversationId || messageIds.length === 0) return;
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'ack_delivered', conversationId, messageIds }));
        return;
      }
      try {
        await apiFetch(`/api/conversations/${conversationId}/ack`, {
          method: 'POST',
          body: JSON.stringify({ messageIds }),
        });
      } catch {
        // Will retry on next open
      }
    },
    [apiFetch]
  );

  // Load cached history immediately, then fetch any undelivered messages from server relay and ack them for immediate DB cleanup
  useEffect(() => {
    setConfirmClearOpen(false);
    if (!user || !activeId) {
      setMessages([]);
      return;
    }
    const cached = loadCachedMessages(user.id, activeId);
    setMessages(cached);
    scrollToBottom(false);

    let alive = true;
    apiFetch<{ items: CachedChatMessage[] }>(`/api/conversations/${activeId}/messages?limit=100`)
      .then((res) => {
        if (!alive) return;
        const incoming = res.items || [];
        if (incoming.length > 0) {
          const merged = mergeChatMessages(loadCachedMessages(user.id, activeId), incoming);
          saveCachedMessages(user.id, activeId, merged);
          setMessages(merged);
          scrollToBottom(false);
          void sendDeliveryAck(
            activeId,
            incoming.map((m) => m.id)
          );
        }
      })
      .catch(() => {});

    return () => {
      alive = false;
    };
  }, [user, activeId, apiFetch, sendDeliveryAck, scrollToBottom]);

  // Persistent auto-reconnecting WebSocket (handles mobile Wi-Fi <-> 4G handoffs smoothly)
  useEffect(() => {
    if (!user || !token) return;
    unmountedRef.current = false;

    const connect = () => {
      if (unmountedRef.current) return;
      const ws = new WebSocket(wsUrl('/ws/chat'));
      wsRef.current = ws;

      ws.onopen = () => {
        reconnectAttemptRef.current = 0;
        ws.send(JSON.stringify({ type: 'auth', token }));
      };

      ws.onmessage = (event) => {
        try {
          const frame = JSON.parse(event.data);
          if (frame.type === 'auth_ok') {
            setWsConnected(true);
            if (activeIdRef.current) {
              ws.send(JSON.stringify({ type: 'join_room', conversationId: activeIdRef.current }));
            }
          } else if (frame.type === 'new_message') {
            const incoming = frame.message as CachedChatMessage;
            const mergedForThread = mergeChatMessages(
              loadCachedMessages(user.id, incoming.conversationId),
              [incoming]
            );
            saveCachedMessages(user.id, incoming.conversationId, mergedForThread);

            if (incoming.conversationId === activeIdRef.current) {
              setMessages(mergedForThread);
              scrollToBottom(true);
            }

            // Immediately acknowledge delivery so the server can purge it from DB once both sides have it
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(
                JSON.stringify({
                  type: 'ack_delivered',
                  conversationId: incoming.conversationId,
                  messageIds: [incoming.id],
                })
              );
            }
          } else if (frame.type === 'messages_purged') {
            const convId = String(frame.conversationId || '');
            const ids = Array.isArray(frame.messageIds)
              ? frame.messageIds.map((v: unknown) => String(v))
              : [];
            if (convId && ids.length > 0) {
              const updated = markCachedMessagesPurged(user.id, convId, ids);
              if (convId === activeIdRef.current) {
                setMessages(updated);
              }
            }
          } else if (frame.type === 'conversation_updated') {
            const updated = frame.conversation as ConversationItem;
            setConversations((prev) => {
              const exists = prev.some((c) => c.id === updated.id);
              const next = exists
                ? prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
                : [updated, ...prev];
              return next.sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt));
            });
          } else if (frame.type === 'error') {
            if (frame.code === 'TELEGRAM_VERIFICATION_REQUIRED') {
              void refreshUser();
            }
            toast(String(frame.error || 'Ошибка чата'), 'error');
          }
        } catch {
          // Ignore malformed frames
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        if (unmountedRef.current) return;
        const delay = Math.min(10_000, 1200 * Math.pow(1.6, reconnectAttemptRef.current));
        reconnectAttemptRef.current += 1;
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };
    };

    connect();
    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      wsRef.current?.close();
      wsRef.current = null;
    };
  }, [user, token, refreshUser, scrollToBottom, toast]);

  useEffect(() => {
    if (wsConnected && activeId && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'join_room', conversationId: activeId }));
      wsRef.current.send(JSON.stringify({ type: 'mark_read', conversationId: activeId }));
    }
  }, [wsConnected, activeId]);

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast(`${label}: ${value}`, 'success');
    } catch {
      toast(value, 'info');
    }
  };

  if (!user) {
    return (
      <main className="mk-container py-10 sm:py-16">
        <div className="mk-card rounded-[18px] border border-black/[0.06] p-8 sm:p-10 max-w-xl mx-auto text-center flex flex-col items-center">
          <EmptyStateSvg variant="chat" className="w-24 h-24 mb-4" />
          <h1 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
            {t(locale, 'signInRequiredTitle')}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#6E737D]">
            {t(locale, 'signInRequiredDesc')}
          </p>
          <Link
            to="/auth"
            className="mt-6 rounded-[12px] bg-[#111111] hover:bg-[#2a2a2e] px-6 h-[46px] text-sm font-semibold text-white inline-flex items-center transition-colors"
          >
            {t(locale, 'signIn')}
          </Link>
        </div>
      </main>
    );
  }

  const activeConv = conversations.find((c) => c.id === activeId);
  const isSellerInActive = Boolean(activeConv && activeConv.sellerId === user.id);
  const buyerNeedsVerification =
    !user.telegramVerified &&
    (!activeConv || activeConv.buyerId === user.id);

  // If a buyer has not verified Telegram yet and came to chat (or has no seller threads), show verification prominently
  const showFullVerifyScreen =
    !user.telegramVerified && !activeId && conversations.every((c) => c.buyerId === user.id);

  const sendMessage = (text: string, imageDataUrl?: string) => {
    if (!activeId || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      toast('Нет связи с сервером чата. Переподключаюсь…', 'error');
      return;
    }
    if (buyerNeedsVerification) {
      toast('Подтвердите Telegram через бота, чтобы отправлять сообщения.', 'error');
      return;
    }
    const clientTempId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    wsRef.current.send(
      JSON.stringify({
        type: 'send_message',
        conversationId: activeId,
        text,
        imageDataUrl,
        clientTempId,
      })
    );
    setDraft('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 900, 0.72);
      sendMessage('', compressed);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Не удалось загрузить фото', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleMessagesScroll = () => {
    const el = messagesScrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 140);
  };

  const handleClearLocalThread = () => {
    if (!activeId) return;
    clearCachedConversation(user.id, activeId);
    setMessages([]);
    setConfirmClearOpen(false);
    toast('Локальная история на этом устройстве очищена.', 'success');
  };

  if (showFullVerifyScreen) {
    return (
      <main className="mk-container py-5 sm:py-10 pb-24 max-w-2xl space-y-4">
        <div className="space-y-1">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">
            {t(locale, 'chatTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#6E737D]">
            Безопасные переписки с проверенными магазинами BAZARX
          </p>
        </div>

        <TelegramVerifyCard
          onVerified={() => {
            void loadConversations();
            if (pendingStoreId) void tryOpenPendingConversation();
          }}
        />
      </main>
    );
  }

  return (
    <main className="mk-container py-3 sm:py-6 pb-20 md:pb-8 space-y-3">
      {/* Desktop / Mobile list top heading */}
      <div className={`${activeId ? 'hidden md:flex' : 'flex'} items-center justify-between gap-3`}>
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">
            {t(locale, 'chatTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#6E737D] truncate">{t(locale, 'chatSubtitle')}</p>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            wsConnected
              ? 'bg-[#0F8A43]/[0.12] text-[#0F8A43]'
              : 'bg-[#F0F1F4] text-[#6E737D]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              wsConnected ? 'bg-[#0F8A43]' : 'bg-[#8C919B] animate-pulse'
            }`}
          />
          {wsConnected ? t(locale, 'chatLive') : t(locale, 'chatConnecting')}
        </span>
      </div>

      {/* Main Split Container (full-screen native sheet on mobile when a conversation is open) */}
      <div
        className={
          activeId
            ? 'fixed inset-0 z-50 flex flex-col bg-white md:static md:z-auto md:mk-card md:rounded-[18px] md:border md:border-black/[0.07] md:grid md:grid-cols-12 md:h-[min(720px,calc(100dvh-168px))] overflow-hidden'
            : 'mk-card rounded-[18px] border border-black/[0.07] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[480px] md:h-[min(720px,calc(100dvh-168px))]'
        }
      >
        {/* Conversations List */}
        <aside
          className={`md:col-span-4 border-b md:border-b-0 md:border-r border-black/[0.07] bg-[#F5F5F7] md:overflow-y-auto divide-y divide-black/[0.06] ${
            activeId ? 'hidden md:block' : 'block'
          }`}
        >
          {!user.telegramVerified && (
            <div className="p-3 bg-white border-b border-black/[0.07]">
              <TelegramVerifyCard
                compact
                title="Подтвердите Telegram"
                description="Чтобы писать продавцам в чат, подтвердите номер через бота."
                onVerified={() => void loadConversations()}
              />
            </div>
          )}

          {conversations.length === 0 ? (
            <div className="p-8 flex flex-col items-center text-center space-y-3">
              <EmptyStateSvg variant="chat" className="w-24 h-24" />
              <p className="text-xs sm:text-sm text-[#6E737D] leading-relaxed">
                {t(locale, 'chatEmptyList')}
              </p>
              <Link
                to="/catalog"
                className="rounded-xl bg-[#111111] px-4 py-2 text-xs font-bold text-white hover:bg-[#2a2a2e]"
              >
                Перейти в каталог
              </Link>
            </div>
          ) : (
            conversations.map((c) => {
              const viewerIsSeller = c.sellerId === user.id;
              const unread = viewerIsSeller ? c.sellerUnread : c.buyerUnread;
              const isSelected = activeId === c.id;
              const displayName = viewerIsSeller ? c.buyerName : c.store?.name || c.sellerName;
              const contactLine = viewerIsSeller
                ? [
                    c.buyerContact?.username ? `@${c.buyerContact.username}` : null,
                    c.buyerContact?.phone || null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : '';

              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSearchParams({ conversation: c.id })}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                    isSelected
                      ? 'bg-white border-l-[3px] border-l-[#111111]'
                      : 'hover:bg-white/70 active:bg-white'
                  }`}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white text-xs font-bold">
                    {getInitials(displayName)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 min-w-0 text-[14px] font-bold text-[#111111]">
                        <span className="truncate">{displayName}</span>
                        {viewerIsSeller && c.buyerContact?.verified && (
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0F8A43]" />
                        )}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#8C919B] tabular-nums">
                        {formatListTime(c.lastMessageAt)}
                      </span>
                    </div>

                    {contactLine && (
                      <p className="mt-0.5 text-[11px] font-mono text-[#229ED9] truncate">
                        {contactLine}
                      </p>
                    )}

                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p className="text-[12px] text-[#6E737D] truncate">
                        {c.product ? `${c.product.sku} · ` : ''}
                        {c.lastMessagePreview || 'Новый диалог'}
                      </p>
                      {unread > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#FF3B30] px-1.5 text-[10px] font-bold text-white tabular-nums">
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Thread Area */}
        <section
          className={`md:col-span-8 flex flex-col flex-1 min-h-0 bg-white ${
            !activeId ? 'hidden md:flex' : 'flex h-[100dvh] md:h-auto'
          }`}
        >
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <EmptyStateSvg variant="chat" className="w-24 h-24 mb-3" />
              <p className="text-sm text-[#6E737D]">{t(locale, 'chatSelectPrompt')}</p>
            </div>
          ) : (
            <>
              {/* Sticky Thread Header */}
              <div className="shrink-0 border-b border-black/[0.07] bg-white px-3 sm:px-5 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => setSearchParams({})}
                      className="md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111] active:scale-95 transition cursor-pointer"
                      aria-label={t(locale, 'back')}
                    >
                      <ChevronLeft className="w-5 h-5" strokeWidth={2} />
                    </button>

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-white text-[11px] font-bold">
                      {getInitials(
                        isSellerInActive
                          ? activeConv.buyerName
                          : activeConv.store?.name || activeConv.sellerName
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-[14px] sm:text-[15px] font-bold text-[#111111] truncate">
                          {isSellerInActive
                            ? activeConv.buyerName
                            : activeConv.store?.name || activeConv.sellerName}
                        </p>
                        {isSellerInActive && activeConv.buyerContact?.verified && (
                          <BadgeCheck className="h-4 w-4 shrink-0 text-[#0F8A43]" />
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6E737D]">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            wsConnected ? 'bg-[#0F8A43]' : 'bg-[#8C919B] animate-pulse'
                          }`}
                        />
                        <span>{wsConnected ? 'В сети' : 'Подключение…'}</span>
                        {activeConv.product && (
                          <>
                            <span>·</span>
                            <Link
                              to={getProductPath(activeConv.product)}
                              className="font-mono hover:text-[#111111] hover:underline truncate"
                            >
                              {activeConv.product.sku}
                            </Link>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isSellerInActive && activeConv.buyerContact?.phone && (
                      <a
                        href={`tel:${activeConv.buyerContact.phone}`}
                        aria-label="Позвонить клиенту"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F8A43]/12 text-[#0F8A43] hover:bg-[#0F8A43]/20 transition"
                      >
                        <Phone className="h-4 w-4" />
                      </a>
                    )}
                    {isSellerInActive && activeConv.buyerContact?.telegramUrl && (
                      <a
                        href={activeConv.buyerContact.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Открыть Telegram клиента"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#229ED9]/12 text-[#229ED9] hover:bg-[#229ED9]/20 transition"
                      >
                        <TelegramPlaneIcon className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmClearOpen((v) => !v)}
                      title="Очистить историю на этом устройстве"
                      aria-label="Очистить локальную историю"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#6E737D] hover:text-red-600 transition cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Seller-only verified buyer contact bar */}
                {isSellerInActive && activeConv.buyerContact && (
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-2.5 py-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#111111]">
                      {activeConv.buyerContact.verified ? (
                        <>
                          <BadgeCheck className="h-3.5 w-3.5 text-[#0F8A43]" />
                          Клиент подтверждён:
                        </>
                      ) : (
                        'Контакты клиента:'
                      )}
                    </span>

                    {activeConv.buyerContact.phone && (
                      <button
                        type="button"
                        onClick={() => handleCopy(activeConv.buyerContact!.phone!, 'Телефон')}
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-mono font-semibold text-[#111111] border border-black/[0.08] cursor-pointer hover:border-black/25"
                      >
                        <Phone className="h-3 w-3 text-[#0F8A43]" />
                        {activeConv.buyerContact.phone}
                        <Copy className="h-2.5 w-2.5 text-[#8C919B]" />
                      </button>
                    )}

                    {activeConv.buyerContact.username && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(`@${activeConv.buyerContact!.username!}`, 'Telegram')
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-mono font-semibold text-[#229ED9] border border-black/[0.08] cursor-pointer hover:border-[#229ED9]/50"
                      >
                        <TelegramPlaneIcon className="h-3 w-3" />@{activeConv.buyerContact.username}
                        <Copy className="h-2.5 w-2.5 text-[#8C919B]" />
                      </button>
                    )}

                    {!activeConv.buyerContact.phone && !activeConv.buyerContact.username && (
                      <span className="text-[#6E737D]">ещё не указаны</span>
                    )}
                  </div>
                )}

                {/* Product context strip */}
                {activeConv.product && (
                  <Link
                    to={getProductPath(activeConv.product)}
                    className="flex items-center gap-2.5 rounded-xl bg-[#F5F5F7] px-2.5 py-1.5 hover:bg-[#EAECEF] transition"
                  >
                    {activeConv.product.image && (
                      <img
                        src={activeConv.product.image}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-9 w-9 rounded-lg object-contain bg-white p-0.5 shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-mono text-[#6E737D] truncate">
                        {t(locale, 'skuLabel')}: {activeConv.product.sku}
                      </p>
                      {activeConv.product.price && activeConv.product.currency && (
                        <p className="text-[12px] font-bold text-[#111111] tabular-nums">
                          {formatMoney(activeConv.product.price, activeConv.product.currency, locale)}
                        </p>
                      )}
                    </div>
                  </Link>
                )}

                {/* Inline clear local cache confirmation */}
                {confirmClearOpen && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs">
                    <span className="text-red-700 font-medium">
                      Удалить локальный кэш этой переписки на данном устройстве?
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmClearOpen(false)}
                        className="rounded-lg bg-white border border-black/[0.1] px-2.5 py-1 font-semibold text-[#111111] cursor-pointer"
                      >
                        Отмена
                      </button>
                      <button
                        type="button"
                        onClick={handleClearLocalThread}
                        className="rounded-lg bg-red-600 px-2.5 py-1 font-bold text-white cursor-pointer"
                      >
                        Очистить
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Messages Scroll Area */}
              <div
                ref={messagesScrollRef}
                onScroll={handleMessagesScroll}
                className="relative flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 space-y-2.5 bg-[#F5F5F7]/50"
              >
                <div className="flex justify-center pb-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-black/[0.06] px-3 py-1 text-[10px] sm:text-[11px] font-medium text-[#6E737D] text-center">
                    <Lock className="h-3 w-3 shrink-0" />
                    Хранится только на ваших устройствах — после доставки удаляется из базы
                  </span>
                </div>

                {messages.length === 0 && (
                  <div className="py-10 text-center text-xs text-[#6E737D]">
                    Напишите первое сообщение продавцу — оно сразу сохранится у вас и собеседника.
                  </div>
                )}

                {messages.map((m) => {
                  const mine = m.senderId === user.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[74%] rounded-[16px] px-3.5 py-2 text-[15px] sm:text-[14px] leading-snug break-words ${
                          mine
                            ? 'bg-[#111111] text-white rounded-br-[4px]'
                            : 'bg-white text-[#111111] border border-black/[0.06] rounded-bl-[4px]'
                        }`}
                      >
                        {m.imageDataUrl && (
                          <button
                            type="button"
                            onClick={() => setLightboxSrc(m.imageDataUrl || null)}
                            className="block mb-1.5 cursor-zoom-in"
                          >
                            <img
                              src={m.imageDataUrl}
                              alt=""
                              className="max-h-60 w-auto rounded-[10px] object-contain"
                            />
                          </button>
                        )}
                        {m.text && <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{m.text}</p>}
                        <div
                          className={`mt-1 flex items-center justify-end gap-1 text-[10px] tabular-nums ${
                            mine ? 'text-white/70' : 'text-[#8C919B]'
                          }`}
                        >
                          <span>{formatMessageTime(m.createdAt)}</span>
                          {mine &&
                            (m.purgedFromServer ? (
                              <span title="Доставлено собеседнику и удалено из базы">
                                <CheckCheck className="h-3 w-3 text-[#4ADE80]" />
                              </span>
                            ) : (
                              <span title="Отправлено">
                                <Check className="h-3 w-3 opacity-80" />
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />

                {showScrollDown && (
                  <button
                    type="button"
                    onClick={() => scrollToBottom(true)}
                    aria-label="Вниз"
                    className="sticky bottom-2 float-right flex h-9 w-9 items-center justify-center rounded-full bg-white border border-black/[0.12] text-[#111111] shadow-md cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Composer or Buyer Verification Gate */}
              {buyerNeedsVerification ? (
                <div className="shrink-0 border-t border-black/[0.07] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] max-h-[60vh] overflow-y-auto">
                  <TelegramVerifyCard
                    compact
                    title="Подтвердите Telegram для отправки сообщений"
                    description="Нужно один раз подтвердить номер (+992 / +998) через бота. После этого ваши сообщения мгновенно дойдут продавцу."
                  />
                </div>
              ) : (
                <div className="shrink-0 border-t border-black/[0.07] bg-white pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                  {/* Horizontally scrollable quick replies on mobile */}
                  <div className="px-3 pt-2 pb-1 flex gap-1.5 overflow-x-auto no-scrollbar">
                    {quickReplies.map((qr) => (
                      <button
                        key={qr}
                        type="button"
                        onClick={() => sendMessage(qr)}
                        className="shrink-0 whitespace-nowrap rounded-full border border-black/[0.08] bg-[#F5F5F7] px-3 py-1.5 text-[12px] font-medium text-[#111111] hover:bg-[#EAECEF] active:scale-[0.98] cursor-pointer transition"
                      >
                        {qr}
                      </button>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (draft.trim()) sendMessage(draft.trim());
                    }}
                    className="flex items-end gap-2 px-3 py-2"
                  >
                    <label
                      aria-label="Прикрепить фото"
                      className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-xl bg-[#F0F1F4] text-[#111111] hover:bg-[#E4E6EB] cursor-pointer transition-colors"
                    >
                      <ImagePlus className="h-5 w-5" strokeWidth={1.75} />
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <textarea
                      rows={1}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 768) {
                          e.preventDefault();
                          if (draft.trim()) sendMessage(draft.trim());
                        }
                      }}
                      placeholder={t(locale, 'chatPlaceholder')}
                      className="flex-1 rounded-xl border border-black/[0.1] bg-[#F0F1F4] px-3.5 py-2.5 min-h-[44px] max-h-28 text-[16px] sm:text-[14px] text-[#111111] placeholder:text-[#8C919B] focus:border-[#111111] focus:bg-white focus:outline-none resize-none transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={!draft.trim()}
                      aria-label={t(locale, 'chatSend')}
                      className="inline-flex h-[44px] w-[44px] sm:w-auto sm:px-4 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#111111] hover:bg-[#2a2a2e] text-[13px] font-semibold text-white disabled:opacity-40 cursor-pointer transition-colors"
                    >
                      <Send className="h-4 w-4" strokeWidth={2} />
                      <span className="hidden sm:inline">{t(locale, 'chatSend')}</span>
                    </button>
                  </form>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxSrc(null)}
            aria-label="Закрыть фото"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxSrc}
            alt=""
            className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </main>
  );
}
