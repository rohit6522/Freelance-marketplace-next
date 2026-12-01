"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSocket } from "@/hooks/useSocket";
import * as messageService from "@/services/messageService";

export function useUnreadMessages(enabled) {
  const pathname = usePathname();
  const { socket, connected } = useSocket();
  const [count, setCount] = useState(0);

  const load = useCallback(async () => {
    if (!enabled) return;
    try {
      const res = await messageService.getUnreadCount();
      setCount(res.data.unread);
    } catch {
      // navbar badge ke liye error dikhana zaroori nahi
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    load();
    const id = setInterval(() => {
      if (!connected && document.visibilityState === "visible") load();
    }, 30000);
    return () => clearInterval(id);
  }, [enabled, pathname, connected, load]);

  useEffect(() => {
    if (!enabled || !socket) return;
    const handleUpdate = () => load();
    socket.on("conversation:updated", handleUpdate);
    socket.on("message:new", handleUpdate);
    return () => {
      socket.off("conversation:updated", handleUpdate);
      socket.off("message:new", handleUpdate);
    };
  }, [enabled, socket, load]);

  return enabled ? count : 0;
}
