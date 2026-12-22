import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ImagePlus, Send } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyStateSvg } from '../components/EmptyStateSvg';
import { wsUrl } from '../lib/api';
import { useApp } from '../lib/appContext';
import { t } from '../lib/i18n';
import { compressImageToDataUrl } from '../lib/media';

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
  store: { id: string; name: string; slug: string } | null;
  product: { id: string; slug: string; sku: string } | null;
}

interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  imageDataUrl?: string;
  createdAt: string;
}

export function ChatPage() {
  const { user, token, locale, apiFetch, toast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeId = searchParams.get('conversation') || '';
  const initialPrefill = searchParams.get('text') || '';

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [draft, setDraft] = useState(initialPrefill);
  const [wsConnected, setWsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const incomingText = searchParams.get('text');
    if (incomingText) setDraft(incomingText);
  }, [searchParams]);

  const quickReplies = [
    t(locale, 'chatQuick1'),
    t(locale, 'chatQuick2'),
    t(locale, 'chatQuick3'),
  ];

  useEffect(() => {
    if (!user) return;
    apiFetch<{ items: ConversationItem[] }>('/api/conversations')
      .then((res) => {
        setConversations(res.items || []);
        if (!activeId && res.items?.[0] && window.innerWidth >= 768) {
          setSearchParams({ conversation: res.items[0].id });
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, apiFetch]);

  useEffect(() => {
    if (!user || !activeId) {
      setMessages([]);
      return;
    }
    apiFetch<{ items: MessageItem[] }>(`/api/conversations/${activeId}/messages?limit=80`)
      .then((res) => setMessages(res.items || []))
      .catch(() => {});
  }, [user, activeId, apiFetch]);

  useEffect(() => {
    if (!user || !token) return;
    const ws = new WebSocket(wsUrl('/ws/chat'));
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'auth', token }));
    };

    ws.onmessage = (event) => {
      try {
        const frame = JSON.parse(event.data);
        if (frame.type === 'auth_ok') {
          setWsConnected(true);
          if (activeId) {
            ws.send(JSON.stringify({ type: 'join_room', conversationId: activeId }));
          }
        } else if (frame.type === 'new_message') {
          const incoming = frame.message as MessageItem;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
          window.setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 40);
        } else if (frame.type === 'conversation_updated') {
          const updated = frame.conversation as ConversationItem;
          setConversations((prev) =>
            prev.map((c) => (c.id === updated.id ? { ...c, ...updated } : c))
          );
        } else if (frame.type === 'error') {
          toast(String(frame.error || 'Chat error'), 'error');
        }
      } catch {
        // Ignore malformed frames
      }
    };

    ws.onclose = () => setWsConnected(false);
    return () => {
      ws.close();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, token]);

  useEffect(() => {
    if (wsConnected && activeId && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'join_room', conversationId: activeId }));
      wsRef.current.send(JSON.stringify({ type: 'mark_read', conversationId: activeId }));
    }
  }, [wsConnected, activeId]);

  if (!user) {
    return (
      <main className="mk-container py-12 sm:py-16">
        <div className="mk-card rounded-[16px] p-10 max-w-xl mx-auto text-center flex flex-col items-center">
          <EmptyStateSvg className="w-24 h-24 mb-4" />
          <h1 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
            {t(locale, 'signInRequiredTitle')}
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#6E737D]">
            {t(locale, 'signInRequiredDesc')}
          </p>
          <Link
            to="/auth"
            className="mt-6 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] px-6 h-[44px] text-sm font-semibold text-white inline-flex items-center transition-colors"
          >
            {t(locale, 'signIn')}
          </Link>
        </div>
      </main>
    );
  }

  const activeConv = conversations.find((c) => c.id === activeId);

  const sendMessage = (text: string, imageDataUrl?: string) => {
    if (!activeId || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      toast(t(locale, 'chatConnecting'), 'error');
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
      toast(err instanceof Error ? err.message : 'Image upload failed', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <main className="mk-container py-5 sm:py-8 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#111111] tracking-tight">
            {t(locale, 'chatTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#6E737D]">{t(locale, 'chatSubtitle')}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[12px] font-medium ${
            wsConnected
              ? 'bg-[#0F8A43]/[0.08] text-[#0F8A43]'
              : 'bg-[#F0F1F4] text-[#6E737D]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              wsConnected ? 'bg-[#0F8A43]' : 'bg-[#8C919B]'
            }`}
          />
          {wsConnected ? t(locale, 'chatLive') : t(locale, 'chatConnecting')}
        </span>
      </div>

      <div className="mk-card rounded-[16px] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
        {/* Conversations List */}
        <aside
          className={`md:col-span-4 border-b md:border-b-0 md:border-r border-black/[0.06] bg-[#F5F5F7]/60 divide-y divide-black/[0.06] ${
            activeId ? 'hidden md:block' : 'block'
          }`}
        >
          {conversations.length === 0 ? (
            <div className="p-8 flex flex-col items-center text-center space-y-3">
              <EmptyStateSvg className="w-24 h-24" />
              <p className="text-xs sm:text-sm text-[#6E737D] leading-relaxed">
                {t(locale, 'chatEmptyList')}
              </p>
            </div>
          ) : (
            conversations.map((c) => {
              const unread = c.buyerId === user.id ? c.buyerUnread : c.sellerUnread;
              const isSelected = activeId === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSearchParams({ conversation: c.id })}
                  className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-white border-l-2 border-l-[#111111]'
                      : 'hover:bg-white/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-[#111111] truncate">
                      {c.buyerId === user.id ? c.store?.name || c.sellerName : c.buyerName}
                    </span>
                    {unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FF2E4C] px-1.5 text-[10px] font-bold text-white tabular-nums">
                        {unread}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[12px] text-[#6E737D] truncate">
                    {c.product ? `${c.product.sku} · ` : ''}
                    {c.lastMessagePreview || '—'}
                  </p>
                </button>
              );
            })
          )}
        </aside>

        {/* Thread Area */}
        <section
          className={`md:col-span-8 flex flex-col bg-white ${
            !activeId ? 'hidden md:flex' : 'flex'
          }`}
        >
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <EmptyStateSvg className="w-24 h-24 mb-3" />
              <p className="text-sm text-[#6E737D]">{t(locale, 'chatSelectPrompt')}</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-black/[0.06] px-4 sm:px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setSearchParams({})}
                  className="md:hidden flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#F0F1F4] text-[#111111]"
                  aria-label={t(locale, 'back')}
                >
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                </button>
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#111111] truncate">
                    {activeConv.buyerId === user.id
                      ? activeConv.store?.name || activeConv.sellerName
                      : activeConv.buyerName}
                  </p>
                  {activeConv.product && (
                    <Link
                      to={`/product/${activeConv.product.slug}`}
                      className="text-[12px] font-mono text-[#6E737D] hover:text-[#111111] hover:underline"
                    >
                      {t(locale, 'skuLabel')}: {activeConv.product.sku}
                    </Link>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 max-h-[380px]">
                {messages.map((m) => {
                  const mine = m.senderId === user.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[82%] rounded-[14px] px-3.5 py-2.5 text-[14px] leading-snug ${
                          mine
                            ? 'bg-[#111111] text-white rounded-br-[4px]'
                            : 'bg-[#F0F1F4] text-[#111111] rounded-bl-[4px]'
                        }`}
                      >
                        {m.imageDataUrl && (
                          <img
                            src={m.imageDataUrl}
                            alt=""
                            className="mb-2 max-h-56 w-auto rounded-[10px] object-contain"
                          />
                        )}
                        {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
                      </div>
                      <span className="mt-1 text-[10px] text-[#8C919B] tabular-nums">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              <div className="border-t border-black/[0.06] px-4 pt-2.5 pb-1 flex flex-wrap gap-1.5">
                {quickReplies.map((qr) => (
                  <button
                    key={qr}
                    type="button"
                    onClick={() => sendMessage(qr)}
                    className="rounded-[8px] border border-black/[0.08] bg-[#F5F5F7] px-2.5 py-1.5 text-[12px] font-medium text-[#111111] hover:bg-[#EAECEF] cursor-pointer transition-colors"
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
                className="flex items-center gap-2 border-t border-black/[0.06] p-3 sm:p-4"
              >
                <label className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#F0F1F4] text-[#111111] hover:bg-[#E4E6EB] cursor-pointer transition-colors">
                  <ImagePlus className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t(locale, 'chatPlaceholder')}
                  className="flex-1 rounded-[10px] border border-black/[0.08] bg-[#F0F1F4] px-3.5 h-[42px] text-[14px] text-[#111111] placeholder:text-[#8C919B] focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="submit"
                  className="inline-flex h-[42px] items-center gap-1.5 rounded-[10px] bg-[#111111] hover:bg-[#2a2a2e] px-4 text-[13px] font-semibold text-white cursor-pointer transition-colors"
                >
                  <Send className="h-4 w-4" strokeWidth={1.75} />
                  <span className="hidden sm:inline">{t(locale, 'chatSend')}</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
