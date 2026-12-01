import { useEffect, useState } from "react";
import {
  clearNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notificationsAreEnabled,
  NOTIFICATIONS_CHANGED_EVENT,
  readNotifications,
  setNotificationsEnabled,
  type NotificationUpdate,
} from "../services/notification.service";

export default function useNotifications() {
  const [notifications, setNotifications] = useState(readNotifications);
  const [enabled, setEnabled] = useState(notificationsAreEnabled);
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => {
      setNotifications(readNotifications());
      setEnabled(notificationsAreEnabled());
    };
    window.addEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(NOTIFICATIONS_CHANGED_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const applyUpdate = (result: NotificationUpdate) => {
    if (!result.ok) {
      setError(result.message || "Unable to update notifications.");
      return;
    }
    setError("");
    setNotifications(readNotifications());
    setEnabled(notificationsAreEnabled());
  };

  const markRead = (id: string) => {
    applyUpdate(markNotificationRead(id));
  };

  const markAllRead = () => {
    applyUpdate(markAllNotificationsRead());
  };

  const clear = () => {
    applyUpdate(clearNotifications());
  };

  const updateEnabled = (value: boolean) => {
    applyUpdate(setNotificationsEnabled(value));
  };

  return {
    notifications,
    unreadCount: notifications.filter((notification) => !notification.readAt)
      .length,
    enabled,
    error,
    markRead,
    markAllRead,
    clear,
    updateEnabled,
  };
}
