import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, CheckCheck, Megaphone, MessageSquare, Package, Send } from './BazarIcons';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { formatDate } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';
import type { NotificationItem } from '../lib/types';

function NotificationIcon({ type }: { type: NotificationItem['type'] }) {
  if (type === 'PROMO_AD') {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:bg-[#0A84FF]/20 dark:text-[#0A84FF]">
        <Megaphone className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
    );
  }
  if (type === 'NEW_PRODUCT') {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:bg-[#0A84FF]/20 dark:text-[#0A84FF]">
        <Package className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
    );
  }
  if (type === 'CHAT_MESSAGE') {
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007AFF]/12 text-[#007AFF] dark:bg-[#0A84FF]/20 dark:text-[#0A84FF]">
        <MessageSquare className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
    );
  }
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black/[0.06] text-[#111114] dark:bg-white/[0.12] dark:text-white">
      <Bell className="h-3.5 w-3.5" strokeWidth={2} />
    </span>
  );
}

export function NotificationsBell({ compact = false }: { compact?: boolean }) {
  const {
    user,
    locale,
    notifications,
    unreadNotifications,
    markAllNotificationsRead,
    markNotificationRead,
    pushSupported,
    pushPermission,
    pushSubscribed,
    pushBusy,
    enablePushNotifications,
    disablePushNotifications,
    sendTestPush,
  } = useApp();
  const copy = getPwaCopy(locale);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  if (!user) return null;

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={copy.notifAria}
        className={
          compact
            ? 'relative flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#EFEFF4] dark:bg-white/[0.1] text-[#111114] dark:text-white active:scale-[0.95] transition cursor-pointer'
            : 'relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111114] dark:text-white hover:bg-[#EFEFF4] dark:hover:bg-white/[0.08] active:scale-[0.97] transition min-w-[56px] cursor-pointer'
        }
      >
        <Bell className={compact ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.75} />
        {!compact && (
          <span className="text-[11px] font-medium text-[#6E737D] dark:text-[#98989D] mt-0.5 whitespace-nowrap">
            {copy.notifEvents}
          </span>
        )}
        {unreadNotifications > 0 && (
          <span
            className={`absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold text-white tabular-nums ${
              compact ? '-top-1 -right-1' : 'top-1 right-2'
            }`}
          >
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[76px] sm:top-full sm:mt-2 z-[75] sm:w-[360px] rounded-2xl border border-black/[0.08] dark:border-white/[0.12] bg-[#F2F2F7] dark:bg-[#1C1C1E] shadow-2xl overflow-hidden bz-enter">
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-[#2C2C2E]/80 px-4 py-3">
            <div>
              <p className="text-[14px] font-bold text-[#111114] dark:text-white">{copy.notifTitle}</p>
              <p className="text-[11px] text-[#6E737D] dark:text-[#98989D]">
                {pushSubscribed && pushPermission === 'granted'
                  ? copy.notifPushActive
                  : copy.notifRealtimeTg}
              </p>
            </div>
            {unreadNotifications > 0 && (
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF] hover:bg-[#007AFF]/10 cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {copy.notifReadAll}
              </button>
            )}
          </div>

          {pushSupported && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] dark:border-white/[0.08] bg-[#F2F2F7] dark:bg-[#1C1C1E] px-4 py-2.5">
              {pushSubscribed && pushPermission === 'granted' ? (
                <>
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={() => void sendTestPush()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#007AFF] dark:bg-[#0A84FF] px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    {copy.notifTestPush}
                  </button>
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={() => void disablePushNotifications()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E737D] dark:text-[#98989D] hover:text-[#111114] dark:hover:text-white cursor-pointer"
                  >
                    <BellOff className="h-3 w-3" />
                    {copy.notifDisable}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  disabled={pushBusy || pushPermission === 'denied'}
                  onClick={() => void enablePushNotifications()}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#007AFF] dark:bg-[#0A84FF] px-3 py-2 text-[12px] font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5" />
                  {pushPermission === 'denied' ? copy.notifDenied : copy.notifEnablePush}
                </button>
              )}
            </div>
          )}

          <div className="max-h-[360px] overflow-y-auto p-2 space-y-2">
            {notifications.length === 0 ? (
              <div className="rounded-xl bg-white dark:bg-[#2C2C2E] px-4 py-8 text-center text-[12px] text-[#6E737D] dark:text-[#98989D] leading-relaxed">
                {copy.notifEmpty}
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    void markNotificationRead(n.id);
                    setOpen(false);
                    navigate(n.url || '/account');
                  }}
                  className={`w-full text-left rounded-xl px-3.5 py-3 transition cursor-pointer flex items-start gap-2.5 ${
                    n.read
                      ? 'bg-white/60 dark:bg-[#2C2C2E]/50 text-[#6E737D] dark:text-[#98989D] hover:bg-white dark:hover:bg-[#2C2C2E]'
                      : 'bg-white dark:bg-[#2C2C2E] text-[#111114] dark:text-white ring-1 ring-[#007AFF]/20 dark:ring-[#0A84FF]/30 shadow-sm'
                  }`}
                >
                  <NotificationIcon type={n.type} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-[12.5px] leading-snug ${
                          n.read
                            ? 'font-medium text-[#525866] dark:text-[#AEAEB2]'
                            : 'font-bold text-[#111114] dark:text-white'
                        }`}
                      >
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="mt-1.5 h-2 w-2 rounded-full bg-[#007AFF] dark:bg-[#0A84FF] shrink-0" />
                      )}
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#6E737D] dark:text-[#98989D] break-words">
                      {n.body}
                    </p>
                    <p className="mt-1 text-[10.5px] tabular-nums text-[#8C919B] dark:text-[#8E8E93]">
                      {formatDate(n.createdAt, locale)}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
