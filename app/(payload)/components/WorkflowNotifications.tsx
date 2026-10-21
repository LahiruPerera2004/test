"use client";

import { useConfig } from "@payloadcms/ui";
import { Bell, CheckCheck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type Notification = {
  id: string;
  title: string;
  message: string;
  href: string;
  readAt?: string | null;
};

export function WorkflowNotifications() {
  const { config } = useConfig();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async () => {
    const query = new URLSearchParams({
      limit: "12",
      sort: "-createdAt",
      depth: "0",
    });
    query.set("where[readAt][exists]", "false");
    const response = await fetch(
      `${config.routes.api}/notifications?${query.toString()}`,
      { credentials: "same-origin" },
    );
    if (!response.ok) return;
    const result = (await response.json()) as { docs?: Notification[] };
    setNotifications(Array.isArray(result.docs) ? result.docs : []);
  }, [config.routes.api]);

  useEffect(() => {
    void loadNotifications();
    const interval = window.setInterval(() => void loadNotifications(), 60000);
    return () => window.clearInterval(interval);
  }, [loadNotifications]);

  useEffect(() => {
    const closeOnOutsidePress = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node))
        setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsidePress);
    return () => document.removeEventListener("mousedown", closeOnOutsidePress);
  }, []);

  const openNotification = async (notification: Notification) => {
    await fetch(`${config.routes.api}/notifications/${notification.id}`, {
      method: "PATCH",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ readAt: new Date().toISOString() }),
    });
    window.location.assign(notification.href);
  };

  return (
    <div className="workflow-notifications" ref={panelRef}>
      <button
        aria-controls="workflow-notification-panel"
        aria-expanded={open}
        aria-label={
          notifications.length
            ? `${notifications.length} unread notifications`
            : "Notifications"
        }
        className="workflow-notifications__toggle"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <Bell aria-hidden="true" size={18} />
        {notifications.length > 0 && (
          <span aria-hidden="true" className="workflow-notifications__count">
            {notifications.length > 9 ? "9+" : notifications.length}
          </span>
        )}
      </button>
      {open && (
        <section
          aria-label="Notifications"
          className="workflow-notifications__panel"
          id="workflow-notification-panel"
        >
          <header>
            <strong>Notifications</strong>
            <span>
              {notifications.length
                ? `${notifications.length} unread`
                : "All caught up"}
            </span>
          </header>
          {notifications.length ? (
            <ul>
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <button
                    onClick={() => void openNotification(notification)}
                    type="button"
                  >
                    <strong>{notification.title}</strong>
                    <span>{notification.message}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p>
              <CheckCheck aria-hidden="true" size={18} /> No pending
              notifications.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
