import { useState } from "react";
import { Bell, Check, X } from "lucide-react";
import useNotifications from "../../hooks/useNotifications";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    enabled,
    error,
    markRead,
    markAllRead,
    clear,
  } = useNotifications();

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={
          unreadCount
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="relative grid size-10 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-folio-soft"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 grid min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-4 text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <section
          aria-label="Notifications"
          className="absolute right-0 top-full z-40 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-left text-slate-800 shadow-2xl"
        >
          <header className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                {unreadCount ? `${unreadCount} unread` : "Recent activity"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close notifications"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </header>

          {!enabled ? (
            <p className="px-4 py-5 text-sm text-slate-500">
              Notifications are paused. You can turn them on in Settings.
            </p>
          ) : notifications.length ? (
            <>
              <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
                {notifications.map((notification) => (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => markRead(notification.id)}
                      className={`w-full px-4 py-3 text-left transition hover:bg-slate-50 ${
                        notification.readAt ? "opacity-65" : "bg-violet-50/60"
                      }`}
                    >
                      <span className="flex items-start gap-3">
                        <span
                          className={`mt-1.5 size-2 shrink-0 rounded-full ${
                            notification.readAt
                              ? "bg-slate-300"
                              : "bg-violet-500"
                          }`}
                        />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold">
                            {notification.title}
                          </span>
                          <span className="mt-1 block text-xs leading-5 text-slate-600">
                            {notification.message}
                          </span>
                          <time
                            className="mt-1 block text-[11px] text-slate-400"
                            dateTime={notification.createdAt}
                          >
                            {new Date(notification.createdAt).toLocaleString()}
                          </time>
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              <footer className="flex items-center justify-between border-t border-slate-100 px-4 py-2">
                <button
                  type="button"
                  onClick={markAllRead}
                  disabled={!unreadCount}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700 hover:underline disabled:opacity-40"
                >
                  <Check className="size-3.5" aria-hidden="true" />
                  Mark all read
                </button>
                <button
                  type="button"
                  onClick={clear}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600"
                >
                  Clear all
                </button>
              </footer>
            </>
          ) : (
            <p className="px-4 py-5 text-sm text-slate-500">
              No activity yet. Saved portfolios and added projects will appear
              here.
            </p>
          )}

          {error && (
            <p className="border-t border-rose-100 px-4 py-2 text-xs text-rose-700" role="alert">
              {error}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
