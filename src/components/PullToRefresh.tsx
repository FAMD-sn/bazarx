import { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useApp } from '../lib/appContext';
import { triggerHaptic } from '../lib/native';

const THRESHOLD = 72;
const MAX_PULL = 112;

export function PullToRefresh() {
  const { refreshMeta, refreshNotifications, user } = useApp();
  const startYRef = useRef<number | null>(null);
  const crossedRef = useRef(false);
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const onTouchStart = (e: React.TouchEvent) => {
    if (refreshing || window.scrollY > 4) {
      startYRef.current = null;
      return;
    }
    startYRef.current = e.touches[0].clientY;
    crossedRef.current = false;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (startYRef.current === null || refreshing) return;
    if (window.scrollY > 4) {
      startYRef.current = null;
      setPullY(0);
      return;
    }
    const delta = e.touches[0].clientY - startYRef.current;
    if (delta <= 0) {
      setPullY(0);
      return;
    }
    const damped = Math.min(MAX_PULL, Math.pow(delta, 0.85));
    setPullY(damped);
    if (damped >= THRESHOLD && !crossedRef.current) {
      crossedRef.current = true;
      void triggerHaptic('light');
    }
  };

  const onTouchEnd = async () => {
    if (startYRef.current === null) return;
    const shouldRefresh = pullY >= THRESHOLD;
    startYRef.current = null;
    if (!shouldRefresh) {
      setPullY(0);
      return;
    }
    setRefreshing(true);
    setPullY(52);
    try {
      await Promise.all([
        refreshMeta(),
        user ? refreshNotifications() : Promise.resolve(),
      ]);
      window.dispatchEvent(new CustomEvent('bazarx:refresh'));
      await new Promise((r) => window.setTimeout(r, 350));
    } finally {
      setRefreshing(false);
      setPullY(0);
    }
  };

  return (
    <div
      className="fixed inset-x-0 top-0 z-[45] pointer-events-none"
      aria-hidden="true"
    >
      {/* Invisible edge drag capture handled via window listeners below */}
      <PullTouchBinder
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      />
      {(pullY > 6 || refreshing) && (
        <div
          className="flex justify-center pt-safe transition-transform duration-150"
          style={{ transform: `translate3d(0, ${Math.min(84, pullY - 8)}px, 0)` }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white dark:bg-[#1C1C24] border border-black/[0.08] dark:border-white/[0.14] shadow-md text-[#111111] dark:text-white">
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`}
              style={
                refreshing
                  ? undefined
                  : { transform: `rotate(${Math.round(pullY * 4)}deg)` }
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect } from 'react';

function PullTouchBinder({
  onTouchStart,
  onTouchMove,
  onTouchEnd,
}: {
  onTouchStart: (e: React.TouchEvent) => void;
  onTouchMove: (e: React.TouchEvent) => void;
  onTouchEnd: () => void;
}) {
  const startRef = useRef(onTouchStart);
  const moveRef = useRef(onTouchMove);
  const endRef = useRef(onTouchEnd);
  startRef.current = onTouchStart;
  moveRef.current = onTouchMove;
  endRef.current = onTouchEnd;

  useEffect(() => {
    const hs = (e: TouchEvent) => startRef.current(e as unknown as React.TouchEvent);
    const hm = (e: TouchEvent) => moveRef.current(e as unknown as React.TouchEvent);
    const he = () => endRef.current();
    document.addEventListener('touchstart', hs, { passive: true });
    document.addEventListener('touchmove', hm, { passive: true });
    document.addEventListener('touchend', he, { passive: true });
    document.addEventListener('touchcancel', he, { passive: true });
    return () => {
      document.removeEventListener('touchstart', hs);
      document.removeEventListener('touchmove', hm);
      document.removeEventListener('touchend', he);
      document.removeEventListener('touchcancel', he);
    };
  }, []);

  return null;
}
