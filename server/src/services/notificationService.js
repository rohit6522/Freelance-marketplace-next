import Notification from "../models/Notification.js";
import ApiError from "../utils/ApiError.js";
import { emitNotification } from "../socket/index.js";
import { getPagination, buildMeta } from "../utils/pagination.js";

export const createNotification = async ({ userId, type = "system", title, body = "", link = "", meta }) => {
  if (!userId || !title) return null;
  try {
    const notification = await Notification.create({
      user: userId,
      type,
      title,
      body,
      link,
      meta,
    });
    emitNotification(userId, notification.toObject());
    return notification;
  } catch {
    return null;
  }
};

export const listNotifications = async (userId, params = {}) => {
  const { page, limit, skip } = getPagination(params, { defaultLimit: 20, maxLimit: 50 });
  const filter = { user: userId };

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: buildMeta(total, page, limit),
  };
};

export const markNotificationRead = async (userId, notificationId) => {
  const updated = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { $set: { isRead: true } },
    { new: true }
  ).lean();
  if (!updated) throw new ApiError(404, "Notification not found");
  return updated;
};

export const markAllNotificationsRead = async (userId) => {
  await Notification.updateMany({ user: userId, isRead: false }, { $set: { isRead: true } });
};
