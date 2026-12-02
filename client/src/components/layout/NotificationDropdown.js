"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Icon from "@/components/ui/Icon";
import { useSocket } from "@/hooks/useSocket";
import { useClosingTransition } from "@/hooks/useClosingTransition";
import * as notificationService from "@/services/notificationService";
import { cn, timeAgo } from "@/lib/utils";

const TYPE_ICONS = {
  order: "receipt_long",
  message: "chat_bubble",
  offer: "local_offer",
  review: "star",
  dispute: "gavel",
  system: "notifications",
};

export default function NotificationDropdown() {
  const router = useRouter();
  const { socket } = useSocket();
  const [open, setOpen] = useState(false);
  const { rendered, closing } = useClosingTransition(open, 170);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [wiggle, setWiggle] = useState(false);
  const wrapRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await notificationService.list({ limit: 15 });
      setItems(res.data.notifications ?? []);
      setUnreadCount(res.data.unreadCount ?? 0);
    } catch {
      // keep silent when offline or logged out
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onNew = (payload) => {
      const n = payload?.notification;
      if (!n) return;
      setItems((prev) => [n, ...prev.filter((item) => item._id !== n._id)].slice(0, 20));
      setUnreadCount((c) => c + 1);
      setWiggle(true);
      setTimeout(() => setWiggle(false), 750);
      toast(n.title, {
        description: n.body || undefined,
        action: n.link
          ? {
              label: "Open",
              onClick: () => router.push(n.link),
            }
          : undefined,
      });
    };
    socket.on("notification:new", onNew);
    return () => socket.off("notification:new", onNew);
  }, [socket, router]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleClickItem = async (item) => {
    if (!item.isRead) {
      setItems((prev) => prev.map((x) => (x._id === item._id ? { ...x, isRead: true } : x)));
      setUnreadCount((c) => Math.max(0, c - 1));
      notificationService.markRead(item._id).catch(() => {});
    }
    setOpen(false);
    if (item.link) router.push(item.link);
  };

  const handleMarkAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setUnreadCount(0);
    notificationService.markAllRead().catch(() => {});
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
        className={cn(
          "relative p-1.5 text-on-surface-variant hover:text-on-surface transition-colors",
          wiggle && "gc-bell-wiggle text-primary"
        )}
      >
        <Icon name="notifications" className="text-body-lg" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-primary text-on-primary text-[10px] font-code-sm font-bold flex items-center justify-center rounded-full">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {rendered && (
        <div
          role="menu"
          data-closing={closing ? "true" : undefined}
          className="gc-dropdown absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface-container-lowest border border-outline-variant shadow-lg z-50"
        >
          <div className="px-space-md py-space-sm bg-surface-container-low border-b border-outline-variant flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase font-bold text-on-surface">
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ""}
            </span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                className="font-code-sm text-code-sm uppercase text-primary font-bold hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto divide-y divide-outline-variant">
            {items.length === 0 ? (
              <p className="p-space-lg text-center font-body-sm text-body-sm text-on-surface-variant">
                No notifications yet. Order, chat, and review alerts appear here.
              </p>
            ) : (
              items.map((item) => (
                <button
                  key={item._id}
                  type="button"
                  role="menuitem"
                  onClick={() => handleClickItem(item)}
                  className={cn(
                    "w-full text-left px-space-md py-space-sm flex items-start gap-space-sm hover:bg-surface-container-low transition-colors",
                    !item.isRead && "bg-primary-fixed/15"
                  )}
                >
                  <div className="w-8 h-8 bg-surface-container flex items-center justify-center shrink-0 mt-0.5">
                    <Icon name={TYPE_ICONS[item.type] ?? "notifications"} className="text-body-md text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("font-label-sm text-label-sm truncate", item.isRead ? "text-on-surface" : "font-bold text-on-surface")}>
                        {item.title}
                      </span>
                      {!item.isRead && <span className="w-2 h-2 bg-primary rounded-full shrink-0" />}
                    </div>
                    {item.body && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">{item.body}</p>
                    )}
                    <span className="font-code-sm text-[11px] text-on-surface-variant block mt-0.5">
                      {timeAgo(item.createdAt)}
                    </span>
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
