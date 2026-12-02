"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import Icon from "@/components/ui/Icon";
import Avatar from "@/components/ui/Avatar";
import { MessageBubble } from "@/components/chat/ChatParts";
import MessageComposer from "@/components/chat/MessageComposer";
import CustomOfferModal from "./CustomOfferModal";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";
import * as conversationService from "@/services/conversationService";

// Id se unique, purane se naya
const merge = (prev, incoming) => {
  const map = new Map(prev.map((m) => [m._id, m]));
  incoming.forEach((m) => map.set(m._id, m));
  return [...map.values()].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
};

export default function MessageThread({ conversationId, meId, onLoaded, onSent, onBack }) {
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [phase, setPhase] = useState("loading");
  const [error, setError] = useState("");
  const [typingName, setTypingName] = useState("");
  const [offerOpen, setOfferOpen] = useState(false);
  const [offerBusyId, setOfferBusyId] = useState(null);
  const [older, setOlder] = useState({ page: 2, has: false, loading: false });
  const listRef = useRef(null);
  const lastSeen = useRef(null);
  const firstLoad = useRef(true);

  const load = useCallback(async () => {
    try {
      const res = await conversationService.getMessages(conversationId, { limit: 30 });
      setConversation(res.data.conversation);
      setMessages((prev) => merge(prev, res.data.messages));
      if (firstLoad.current) {
        firstLoad.current = false;
        setOlder({ page: 2, has: res.data.pagination.hasNext, loading: false });
        onLoaded?.(res.data.conversation);
      }
      setPhase("ready");
    } catch (err) {
      setError(err.message);
      setPhase((p) => (p === "ready" ? p : "error"));
    }
  }, [conversationId, onLoaded]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const id = setInterval(() => {
      if (!connected && document.visibilityState === "visible") load();
    }, 8000);
    return () => clearInterval(id);
  }, [load, connected]);

  useEffect(() => {
    if (!socket || !conversationId) return;

    socket.emit("conversation:join", conversationId);

    const onNewMessage = (payload) => {
      if (payload?.conversationId !== conversationId || !payload.message) return;
      setMessages((prev) => merge(prev, [payload.message]));
      if (payload.message.sender?._id !== meId) {
        setTypingName("");
        conversationService.markRead(conversationId).catch(() => {});
      }
    };

    const onMessageUpdated = (payload) => {
      if (payload?.conversationId !== conversationId || !payload.message) return;
      setMessages((prev) => prev.map((m) => (m._id === payload.message._id ? payload.message : m)));
    };

    const onRead = (payload) => {
      if (payload?.conversationId !== conversationId || !payload.readerId) return;
      setMessages((prev) =>
        prev.map((m) => {
          if (m.sender?._id !== meId) return m;
          const readBy = m.readBy ?? [];
          return readBy.includes(payload.readerId) ? m : { ...m, readBy: [...readBy, payload.readerId] };
        })
      );
    };

    const onTyping = (payload) => {
      if (payload?.conversationId !== conversationId || payload.userId === meId) return;
      setTypingName(payload.isTyping ? payload.name || "User" : "");
    };

    socket.on("message:new", onNewMessage);
    socket.on("message:updated", onMessageUpdated);
    socket.on("conversation:read", onRead);
    socket.on("typing:update", onTyping);

    return () => {
      socket.emit("typing:stop", { conversationId });
      socket.emit("conversation:leave", conversationId);
      socket.off("message:new", onNewMessage);
      socket.off("message:updated", onMessageUpdated);
      socket.off("conversation:read", onRead);
      socket.off("typing:update", onTyping);
    };
  }, [socket, conversationId, meId]);

  // Naya message end me aaye tabhi neeche scroll (purane load karne par nahi)
  const lastId = messages[messages.length - 1]?._id;
  useEffect(() => {
    const el = listRef.current;
    if (el && lastId && lastId !== lastSeen.current) {
      lastSeen.current = lastId;
      el.scrollTop = el.scrollHeight;
    }
  }, [lastId]);

  const loadOlder = async () => {
    setOlder((o) => ({ ...o, loading: true }));
    try {
      const res = await conversationService.getMessages(conversationId, { limit: 30, page: older.page });
      setMessages((prev) => merge(prev, res.data.messages));
      setOlder({ page: older.page + 1, has: res.data.pagination.hasNext, loading: false });
    } catch (err) {
      setError(err.message);
      setOlder((o) => ({ ...o, loading: false }));
    }
  };

  const send = async ({ text, attachments }) => {
    await conversationService.sendMessage(conversationId, { text: text || undefined, attachments });
    await load();
    onSent?.();
  };

  const emitTyping = useCallback(
    (isTyping) => {
      if (!socket || !conversationId) return;
      socket.emit(isTyping ? "typing:start" : "typing:stop", { conversationId });
    },
    [socket, conversationId]
  );

  const acceptOffer = async (messageId) => {
    setOfferBusyId(messageId);
    try {
      const res = await conversationService.acceptOffer(conversationId, messageId);
      setMessages((prev) => prev.map((m) => (m._id === messageId ? res.data.message : m)));
      toast.success("Custom offer accepted! Order placed in escrow.");
      onSent?.();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setOfferBusyId(null);
    }
  };

  const declineOffer = async (messageId) => {
    setOfferBusyId(messageId);
    try {
      const res = await conversationService.declineOffer(conversationId, messageId);
      setMessages((prev) => prev.map((m) => (m._id === messageId ? res.data.message : m)));
      toast.success("Offer declined");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setOfferBusyId(null);
    }
  };

  const other = conversation?.other;
  const context = conversation?.order
    ? { href: `/orders?id=${conversation.order._id}`, label: `Order #${conversation.order.orderNumber}` }
    : conversation?.gig
      ? { href: `/gigs/${conversation.gig.slug}`, label: conversation.gig.title }
      : null;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant flex flex-col h-full min-h-0">
      {/* Header */}
      <div className="flex items-center gap-space-sm p-space-md border-b border-outline-variant">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="lg:hidden w-8 h-8 border border-on-surface flex items-center justify-center hover:bg-on-surface hover:text-white"
        >
          <Icon name="arrow_back" className="text-[18px]" />
        </button>
        {other && <Avatar user={other} size="w-10 h-10" shape="square" />}
        <div className="min-w-0 flex-1">
          {other?.role === "freelancer" ? (
            <Link
              href={`/freelancers/${other._id}`}
              className="font-headline-sm text-headline-sm text-on-surface font-bold hover:text-primary block truncate"
            >
              {other.name}
            </Link>
          ) : (
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold block truncate">
              {other?.companyName || other?.name || "Conversation"}
            </span>
          )}
          {context && (
            <Link href={context.href} className="font-code-sm text-code-sm text-primary uppercase hover:underline block truncate">
              {context.label}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-space-sm shrink-0">
          {user?.role === "freelancer" && (
            <button
              type="button"
              onClick={() => setOfferOpen(true)}
              className="px-space-sm py-1.5 bg-primary text-on-primary font-label-sm text-label-sm uppercase font-bold hover:bg-primary-container transition-colors inline-flex items-center gap-1"
            >
              <Icon name="local_offer" className="text-body-sm" />
              Create Offer
            </button>
          )}
          <div className="hidden sm:flex items-center gap-space-xs">
            <span className="w-2 h-2 bg-primary" />
            <span className="font-code-sm text-code-sm text-primary font-bold">
              {connected ? "LIVE // REALTIME" : "AUTO-REFRESH 8S"}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto min-h-0 p-space-md flex flex-col gap-space-md">
        {phase === "loading" && <div className="h-24 bg-surface-container-low animate-pulse" />}
        {phase === "error" && (
          <p role="alert" className="font-body-sm text-body-sm text-error">
            {error || "Could not load this conversation."}
          </p>
        )}

        {older.has && (
          <button
            type="button"
            onClick={loadOlder}
            disabled={older.loading}
            className="self-center font-label-sm text-label-sm uppercase font-bold text-primary hover:underline disabled:opacity-60"
          >
            {older.loading ? "Loading..." : "Load earlier messages"}
          </button>
        )}

        {phase === "ready" && messages.length === 0 && (
          <p className="font-body-sm text-body-sm text-on-surface-variant text-center py-space-lg">
            No messages yet. Say hello to start the conversation.
          </p>
        )}

        {messages.map((message) => (
          <MessageBubble
            key={message._id}
            message={message}
            isOwn={message.sender?._id === meId}
            viewerRole={user?.role}
            offerBusyId={offerBusyId}
            onAcceptOffer={acceptOffer}
            onDeclineOffer={declineOffer}
          />
        ))}
      </div>

      <div className="p-space-sm border-t border-outline-variant space-y-1">
        {typingName && (
          <p className="font-code-sm text-code-sm text-primary px-space-xs" aria-live="polite">
            {typingName} is typing...
          </p>
        )}
        <MessageComposer onSend={send} onTyping={emitTyping} />
      </div>

      <CustomOfferModal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        conversationId={conversationId}
        gigId={conversation?.gig?._id}
        onSent={(msg) => {
          setMessages((prev) => merge(prev, [msg]));
          onSent?.();
        }}
      />
    </div>
  );
}