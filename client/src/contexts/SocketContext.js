"use client";

import { createContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "@/hooks/useAuth";
import * as authService from "@/services/authService";

export const SocketContext = createContext({ socket: null, connected: false });

const resolveSocketUrl = () => {
  if (process.env.NEXT_PUBLIC_SOCKET_URL) return process.env.NEXT_PUBLIC_SOCKET_URL;
  if (typeof window === "undefined") return undefined;
  if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
    return `${window.location.protocol}//${window.location.hostname}:5000`;
  }
  return undefined;
};

export function SocketProvider({ children }) {
  const { status, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  const userId = status === "authenticated" ? user?._id : null;

  useEffect(() => {
    if (!userId) {
      setSocket(null);
      setConnected(false);
      return;
    }

    let cancelled = false;
    let instance = null;

    const connect = async () => {
      let token = null;
      try {
        const res = await authService.getSocketToken();
        token = res.data?.token ?? null;
      } catch {
        // Fallback to HTTP-only cookie handshake
      }
      if (cancelled) return;

      const url = resolveSocketUrl();
      instance = io(url, {
        withCredentials: true,
        transports: ["websocket", "polling"],
        auth: token ? { token } : undefined,
        reconnectionAttempts: 5,
        reconnectionDelay: 2000,
      });

      instance.on("connect", () => {
        if (!cancelled) setConnected(true);
      });
      instance.on("disconnect", () => {
        if (!cancelled) setConnected(false);
      });
      instance.on("connect_error", () => {
        if (!cancelled) setConnected(false);
      });

      setSocket(instance);
    };

    connect();

    return () => {
      cancelled = true;
      setConnected(false);
      setSocket(null);
      instance?.disconnect();
    };
  }, [userId]);

  const value = useMemo(() => ({ socket, connected }), [socket, connected]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}
