import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, CheckCheck, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../lib/appContext';
import { formatDate } from '../lib/i18n';
import { getPwaCopy } from '../lib/pwaI18n';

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
            ? 'relative flex h-9 w-9 items-center justify-center rounded-[9px] bg-[#F0F1F4] text-[#111111] active:scale-[0.95] transition cursor-pointer'
            : 'relative flex flex-col items-center justify-center rounded-[12px] px-2.5 py-1.5 text-[#111111] hover:bg-[#F0F1F4] active:scale-[0.97] transition min-w-[56px] cursor-pointer'
        }
      >
        <Bell className={compact ? 'h-4 w-4' : 'h-5 w-5'} strokeWidth={1.75} />
        {!compact && (
          <span className="text-[11px] font-medium text-[#6E737D] mt-0.5 whitespace-nowrap">
            {copy.notifEvents}
          </span>
        )}
        {unreadNotifications > 0 && (
          <span
            className={`absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF2E4C] px-1 text-[10px] font-bold text-white tabular-nums ${
              compact ? '-top-1 -right-1' : 'top-1 right-2'
            }`}
          >
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[76px] sm:top-full sm:mt-2 z-50 sm:w-[360px] rounded-2xl border border-black/[0.08] bg-white shadow-2xl overflow-hidden bz-enter">
          <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3">
            <div>
              <p className="text-sm font-bold text-[#111111]">{copy.notifTitle}</p>
              <p className="text-[11px] text-[#6E737D]">
                {pushSubscribed && pushPermission === 'granted'
                  ? copy.notifPushActive
                  : copy.notifRealtimeTg}
              </p>
            </div>
            {unreadNotifications > 0 && (
              <button
                type="button"
                onClick={() => void markAllNotificationsRead()}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#111111] hover:bg-[#F0F1F4] cursor-pointer"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                {copy.notifReadAll}
              </button>
            )}
          </div>

          {pushSupported && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] bg-[#F5F5F7] px-4 py-2.5">
              {pushSubscribed && pushPermission === 'granted' ? (
                <>
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={() => void sendTestPush()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#111111] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="h-3 w-3" />
                    {copy.notifTestPush}
                  </button>
                  <button
                    type="button"
                    disabled={pushBusy}
                    onClick={() => void disablePushNotifications()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6E737D] hover:text-[#111111] cursor-pointer"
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
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-3 py-2 text-xs font-bold text-white hover:bg-[#2a2a2e] disabled:opacity-50 cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5" />
                  {pushPermission === 'denied' ? copy.notifDenied : copy.notifEnablePush}
                </button>
              )}
            </div>
          )}

          <div className="max-h-[340px] overflow-y-auto divide-y divide-black/[0.05]">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#6E737D] leading-relaxed">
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
                    navigate(n.url || '/seller');
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-[#F5F5F7] transition cursor-pointer ${
                    n.read ? 'opacity-75' : 'bg-[#F0F1F4]/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-bold text-[#111111] leading-snug">{n.title}</p>
                    {!n.read && (
                      <span className="mt-1 h-2 w-2 rounded-full bg-[#FF2E4C] shrink-0" />
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#6E737D] leading-relaxed">{n.body}</p>
                  <p className="mt-1 text-[10px] font-mono text-[#8C919B]">
                    {formatDate(n.createdAt, locale)}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
