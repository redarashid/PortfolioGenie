export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationUpdate {
  ok: boolean;
  message?: string;
}

const STORAGE_KEY = "folio:notifications";
const ENABLED_STORAGE_KEY = "folio:notifications-enabled";
export const NOTIFICATIONS_CHANGED_EVENT = "folio:notifications-changed";
const MAX_NOTIFICATIONS = 30;

function isAppNotification(value: unknown): value is AppNotification {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<AppNotification>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.message === "string" &&
    typeof item.createdAt === "string" &&
    (item.readAt === null || typeof item.readAt === "string")
  );
}

export function readNotifications(): AppNotification[] {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as unknown;
    return Array.isArray(stored) ? stored.filter(isAppNotification) : [];
  } catch {
    return [];
  }
}

export function notificationsAreEnabled(): boolean {
  return localStorage.getItem(ENABLED_STORAGE_KEY) !== "false";
}

function storeNotifications(items: AppNotification[]): NotificationUpdate {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update notifications in this browser.",
    };
  }
}

export function addNotification(
  title: string,
  message: string,
): NotificationUpdate {
  if (!notificationsAreEnabled()) return { ok: true };

  const notification: AppNotification = {
    id: crypto.randomUUID(),
    title,
    message,
    createdAt: new Date().toISOString(),
    readAt: null,
  };
  return storeNotifications(
    [notification, ...readNotifications()].slice(0, MAX_NOTIFICATIONS),
  );
}

export function markNotificationRead(id: string): NotificationUpdate {
  const readAt = new Date().toISOString();
  return storeNotifications(
    readNotifications().map((notification) =>
      notification.id === id ? { ...notification, readAt } : notification,
    ),
  );
}

export function markAllNotificationsRead(): NotificationUpdate {
  const readAt = new Date().toISOString();
  return storeNotifications(
    readNotifications().map((notification) =>
      notification.readAt ? notification : { ...notification, readAt },
    ),
  );
}

export function clearNotifications(): NotificationUpdate {
  return storeNotifications([]);
}

export function setNotificationsEnabled(enabled: boolean): NotificationUpdate {
  try {
    localStorage.setItem(ENABLED_STORAGE_KEY, String(enabled));
    window.dispatchEvent(new Event(NOTIFICATIONS_CHANGED_EVENT));
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to update notification settings in this browser.",
    };
  }
}
