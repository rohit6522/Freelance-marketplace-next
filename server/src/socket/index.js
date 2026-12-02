import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Order from "../models/Order.js";

let io = null;

const isObjectId = (v) => typeof v === "string" && /^[a-f\d]{24}$/i.test(v);

const parseCookie = (header = "", name = "token") => {
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return null;
      }
    }
  }
  return null;
};

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:3000",
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token || parseCookie(socket.handshake.headers.cookie, "token");
      if (!token) return next(new Error("Unauthorized"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id name role isActive passwordChangedAt");
      if (!user || !user.isActive || user.changedPasswordAfter(decoded.iat)) {
        return next(new Error("Unauthorized"));
      }

      socket.user = { _id: String(user._id), name: user.name, role: user.role };
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id;
    socket.join(`user:${userId}`);

    socket.on("conversation:join", async (conversationId) => {
      if (!isObjectId(conversationId)) return;
      const allowed = await Conversation.exists({ _id: conversationId, participants: userId });
      if (allowed) socket.join(`conversation:${conversationId}`);
    });

    socket.on("conversation:leave", (conversationId) => {
      if (!isObjectId(conversationId)) return;
      socket.leave(`conversation:${conversationId}`);
    });

    socket.on("order:join", async (orderId) => {
      if (!isObjectId(orderId)) return;
      const allowed = await Order.exists({
        _id: orderId,
        $or: [{ client: userId }, { freelancer: userId }],
      });
      if (allowed) socket.join(`order:${orderId}`);
    });

    socket.on("order:leave", (orderId) => {
      if (!isObjectId(orderId)) return;
      socket.leave(`order:${orderId}`);
    });

    socket.on("typing:start", ({ conversationId } = {}) => {
      if (!isObjectId(conversationId)) return;
      const room = `conversation:${conversationId}`;
      if (!socket.rooms.has(room)) return;
      socket.to(room).emit("typing:update", {
        conversationId,
        userId,
        name: socket.user.name,
        isTyping: true,
      });
    });

    socket.on("typing:stop", ({ conversationId } = {}) => {
      if (!isObjectId(conversationId)) return;
      const room = `conversation:${conversationId}`;
      if (!socket.rooms.has(room)) return;
      socket.to(room).emit("typing:update", {
        conversationId,
        userId,
        name: socket.user.name,
        isTyping: false,
      });
    });
  });

  return io;
};

export const getIO = () => io;

export const emitNewMessage = ({ conversationId, participants = [], message }) => {
  if (!io || !conversationId || !message) return;
  const cid = String(conversationId);
  io.to(`conversation:${cid}`).emit("message:new", { conversationId: cid, message });

  for (const uid of participants) {
    io.to(`user:${String(uid)}`).emit("conversation:updated", {
      conversationId: cid,
      senderId: message.sender?._id ? String(message.sender._id) : null,
    });
  }
};

export const emitMessageUpdated = ({ conversationId, message }) => {
  if (!io || !conversationId || !message) return;
  io.to(`conversation:${String(conversationId)}`).emit("message:updated", {
    conversationId: String(conversationId),
    message,
  });
};

export const emitConversationRead = ({ userId, conversationId }) => {
  if (!io || !userId || !conversationId) return;
  const cid = String(conversationId);
  const uid = String(userId);
  io.to(`user:${uid}`).emit("conversation:updated", { conversationId: cid, read: true });
  io.to(`conversation:${cid}`).emit("conversation:read", { conversationId: cid, readerId: uid });
};

export const emitNotification = (userId, notification) => {
  if (!io || !userId || !notification) return;
  io.to(`user:${String(userId)}`).emit("notification:new", { notification });
};

export const emitOrderUpdated = (order, eventType = "updated") => {
  if (!io || !order) return;
  const payload = {
    orderId: String(order._id),
    status: order.status,
    eventType,
  };
  io.to(`order:${payload.orderId}`).emit("order:updated", payload);
  if (order.client) io.to(`user:${String(order.client)}`).emit("order:updated", payload);
  if (order.freelancer) io.to(`user:${String(order.freelancer)}`).emit("order:updated", payload);
};
