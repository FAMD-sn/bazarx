export interface CachedChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  clientTempId?: string;
  text: string;
  imageDataUrl?: string;
  createdAt: string;
  purgedFromServer?: boolean;
}

const MAX_MESSAGES_PER_THREAD = 200;

function keyFor(userId: string, conversationId: string): string {
  return `bazarx_chat_v1_${userId}_${conversationId}`;
}

export function loadCachedMessages(
  userId: string,
  conversationId: string
): CachedChatMessage[] {
  if (typeof window === 'undefined' || !userId || !conversationId) return [];
  try {
    const raw = window.localStorage.getItem(keyFor(userId, conversationId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CachedChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveCachedMessages(
  userId: string,
  conversationId: string,
  messages: CachedChatMessage[]
): void {
  if (typeof window === 'undefined' || !userId || !conversationId) return;
  const trimmed = messages.slice(-MAX_MESSAGES_PER_THREAD);
  const storageKey = keyFor(userId, conversationId);
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
  } catch {
    // Storage quota hit (likely due to base64 images): strip oldest images while keeping all text
    try {
      const stripped = trimmed.map((m, idx) =>
        idx < trimmed.length - 8 && m.imageDataUrl
          ? { ...m, imageDataUrl: undefined, text: m.text || '[Фото]' }
          : m
      );
      window.localStorage.setItem(storageKey, JSON.stringify(stripped));
    } catch {
      try {
        // Last resort: keep latest 80 text-only messages
        const minimal = trimmed
          .slice(-80)
          .map(({ imageDataUrl: _drop, ...rest }) => ({
            ...rest,
            text: rest.text || '[Фото]',
          }));
        window.localStorage.setItem(storageKey, JSON.stringify(minimal));
      } catch {
        // Ignore if storage is disabled
      }
    }
  }
}

export function mergeChatMessages(
  existing: CachedChatMessage[],
  incoming: CachedChatMessage[]
): CachedChatMessage[] {
  const byId = new Map<string, CachedChatMessage>();
  for (const m of existing) {
    if (m && m.id) byId.set(m.id, m);
  }
  for (const m of incoming) {
    if (!m || !m.id) continue;
    const prev = byId.get(m.id);
    if (prev) {
      byId.set(m.id, {
        ...prev,
        ...m,
        purgedFromServer: Boolean(prev.purgedFromServer || m.purgedFromServer),
        imageDataUrl: m.imageDataUrl || prev.imageDataUrl,
      });
    } else {
      byId.set(m.id, m);
    }
  }
  return Array.from(byId.values())
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-MAX_MESSAGES_PER_THREAD);
}

export function markCachedMessagesPurged(
  userId: string,
  conversationId: string,
  messageIds: string[]
): CachedChatMessage[] {
  const idSet = new Set(messageIds);
  const current = loadCachedMessages(userId, conversationId);
  let changed = false;
  const updated = current.map((m) => {
    if (idSet.has(m.id) && !m.purgedFromServer) {
      changed = true;
      return { ...m, purgedFromServer: true };
    }
    return m;
  });
  if (changed) saveCachedMessages(userId, conversationId, updated);
  return updated;
}

export function clearCachedConversation(userId: string, conversationId: string): void {
  if (typeof window === 'undefined' || !userId || !conversationId) return;
  try {
    window.localStorage.removeItem(keyFor(userId, conversationId));
  } catch {
    // ignore
  }
}
