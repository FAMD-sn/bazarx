import { useCallback, useEffect, useRef, useState } from 'react';

export function readDraft<T extends Record<string, unknown>>(key: string): T | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as T;
    }
  } catch {
    // Ignore corrupted storage
  }
  return null;
}

export function writeDraft(key: string, data: Record<string, unknown>): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function removeDraft(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Persists a form draft object in localStorage with debounced writes.
 * Safe for private mode, quota errors, and SSR.
 */
export function useDraftSaver(key: string, data: Record<string, unknown>, enabled = true) {
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const firstRunRef = useRef(true);

  useEffect(() => {
    if (!enabled) return;
    if (firstRunRef.current) {
      firstRunRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      if (writeDraft(key, data)) {
        setSavedAt(Date.now());
      }
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled, JSON.stringify(data)]);

  const clear = useCallback(() => {
    removeDraft(key);
    setSavedAt(null);
  }, [key]);

  return { savedAt, clear };
}

/**
 * Clamps a string to maxLen and tells the caller if truncation happened.
 */
export function clampText(raw: string, maxLen: number): { value: string; truncated: boolean } {
  if (raw.length > maxLen) {
    return { value: raw.slice(0, maxLen), truncated: true };
  }
  return { value: raw, truncated: false };
}
