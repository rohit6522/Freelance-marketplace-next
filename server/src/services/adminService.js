import User from "../models/User.js";
import Gig from "../models/Gig.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Payment from "../models/Payment.js";
import Category from "../models/Category.js";
import ApiError from "../utils/ApiError.js";
import { GIG_STATUS, ORDER_STATUS, PAYMENT_STATUS, ROLES } from "../utils/constants.js";
import { formatMoney, round2 } from "../utils/money.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import { runInTransaction } from "../utils/transaction.js";
import { recomputeGigRating } from "./reviewService.js";
import { recomputeSellerStats } from "./sellerService.js";
import * as paymentService from "./paymentService.js";
import * as messageService from "./messageService.js";
import { createNotification } from "./notificationService.js";
import { listAuditLogs, recordAudit } from "./auditService.js";
import { emitNewMessage, emitOrderUpdated } from "../socket/index.js";

const ACTIVE_ORDER_STATUSES = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.IN_PROGRESS,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.REVISION_REQUESTED,
];

export const getAdminOverview = async () => {
  const [
    clients,
    freelancers,
    suspendedUsers,
    publishedGigs,
    pausedGigs,
    activeOrders,
    completedOrders,
    disputedOrders,
    categoriesCount,
    reportedReviews,
    hiddenReviews,
    paymentRows,
  ] = await Promise.all([
    User.countDocuments({ role: ROLES.CLIENT, isActive: true }),
    User.countDocuments({ role: ROLES.FREELANCER, isActive: true }),
    User.countDocuments({ isActive: false }),
    Gig.countDocuments({ status: GIG_STATUS.PUBLISHED }),
    Gig.countDocuments({ status: GIG_STATUS.PAUSED }),
    Order.countDocuments({ status: { $in: ACTIVE_ORDER_STATUSES } }),
    Order.countDocuments({ status: ORDER_STATUS.COMPLETED }),
    Order.countDocuments({ status: ORDER_STATUS.DISPUTED }),
    Category.countDocuments({}),
    Review.countDocuments({ "reports.0": { $exists: true }, isHidden: false }),
    Review.countDocuments({ isHidden: true }),
    Payment.aggregate([
      { $match: { status: { $in: [PAYMENT_STATUS.HELD, PAYMENT_STATUS.RELEASED] } } },
      {
        $group: {
          _id: null,
          released: { $sum: "$releasedAmount" },
          held: {
            $sum: {
              $cond: [
                { $eq: ["$status", PAYMENT_STATUS.HELD] },
                { $subtract: ["$amount", "$releasedAmount"] },
                0,
              ],
            },
          },
        },
      },
    ]),
  ]);

  const pay = paymentRows[0] || { released: 0, held: 0 };

  return {
    users: { clients, freelancers, suspended: suspendedUsers, totalActive: clients + freelancers },
    gigs: { published: publishedGigs, paused: pausedGigs },
    orders: { active: activeOrders, completed: completedOrders, disputed: disputedOrders },
    categories: categoriesCount,
    moderation: { reportedReviews, hiddenReviews },
    escrow: { held: round2(pay.held), released: round2(pay.released), isSimulated: true },
  };
};

export const listModerationReviews = async (params = {}) => {
  const { filter: mode = "reported", q } = params;
  const { page, limit, skip } = getPagination(params, { defaultLimit: 12 });

  const filter = {};
  if (mode === "reported") {
    filter["reports.0"] = { $exists: true };
  } else if (mode === "hidden") {
    filter.isHidden = true;
  }

  if (q) filter.comment = new RegExp(escapeRegex(q), "i");

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("client", "name email avatar isActive")
      .populate("freelancer", "name email avatar isActive")
      .populate("gig", "title slug")
      .populate("reports.reportedBy", "name email role")
      .sort({ isHidden: 1, updatedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return { reviews, pagination: buildMeta(total, page, limit) };
};

export const setReviewVisibility = (adminUser, reviewId, isHidden) =>
  runInTransaction(async (session) => {
    const review = await Review.findById(reviewId).session(session);
    if (!review) throw new ApiError(404, "Review not found");

    review.isHidden = isHidden;
    await review.save({ session });

    await recomputeGigRating(review.gig, session);
    await recomputeSellerStats(review.freelancer, session);
    await recordAudit(
      {
        actorId: adminUser?._id,
        action: isHidden ? "review.hide" : "review.restore",
        targetType: "review",
        targetId: review._id,
        summary: `${isHidden ? "Hidden" : "Restored"} review ${review._id}`,
      },
      session
    );
    return review;
  });

export const dismissReviewReports = async (adminUser, reviewId) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new ApiError(404, "Review not found");

  review.reports = [];
  await review.save();
  await recordAudit({
    actorId: adminUser?._id,
    action: "review.dismiss_reports",
    targetType: "review",
    targetId: review._id,
    summary: `Dismissed reports on review ${review._id}`,
  });
  return review;
};

export const listAdminUsers = async (params = {}) => {
  const { role, status, q } = params;
  const { page, limit, skip } = getPagination(params, { defaultLimit: 15 });

  const filter = {};
  if (role) filter.role = role;
  if (status === "active") filter.isActive = true;
  if (status === "suspended") filter.isActive = false;

  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const [gigCounts, orderCounts] = await Promise.all([
    Gig.aggregate([
      { $match: { freelancer: { $in: userIds } } },
      { $group: { _id: "$freelancer", count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: { $or: [{ client: { $in: userIds } }, { freelancer: { $in: userIds } }] } },
      {
        $project: {
          parties: ["$client", "$freelancer"],
        },
      },
      { $unwind: "$parties" },
      { $match: { parties: { $in: userIds } } },
      { $group: { _id: "$parties", count: { $sum: 1 } } },
    ]),
  ]);

  const gigMap = new Map(gigCounts.map((g) => [String(g._id), g.count]));
  const orderMap = new Map(orderCounts.map((o) => [String(o._id), o.count]));

  return {
    users: users.map((u) => ({
      ...u,
      gigCount: gigMap.get(String(u._id)) || 0,
      orderCount: orderMap.get(String(u._id)) || 0,
    })),
    pagination: buildMeta(total, page, limit),
  };
};

export const setUserStatus = (adminUser, targetUserId, isActive) =>
  runInTransaction(async (session) => {
    const target = await User.findById(targetUserId).session(session);
    if (!target) throw new ApiError(404, "User not found");

    if (target._id.equals(adminUser._id)) {
      throw new ApiError(403, "You cannot change your own active status here");
    }
    if (target.role === ROLES.ADMIN) {
      throw new ApiError(403, "Admin accounts cannot be suspended from the moderation panel");
    }

    target.isActive = isActive;
    await target.save({ session });

    if (!isActive && target.role === ROLES.FREELANCER) {
      await Gig.updateMany(
        { freelancer: target._id, status: GIG_STATUS.PUBLISHED },
        { $set: { status: GIG_STATUS.PAUSED } },
        { session }
      );
    }

    await recordAudit(
      {
        actorId: adminUser._id,
        action: isActive ? "user.reactivate" : "user.suspend",
        targetType: "user",
        targetId: target._id,
        summary: `${isActive ? "Reactivated" : "Suspended"} account ${target.email}`,
      },
      session
    );

    return target;
  });

/* ------------------------------ DISPUTES ------------------------------ */

export const listDisputedOrders = async (params = {}) => {
  const { filter: mode = "open" } = params;
  const { page, limit, skip } = getPagination(params, { defaultLimit: 12 });

  const filter =
    mode === "resolved"
      ? { "disputeResolution.resolvedAt": { $exists: true } }
      : mode === "all"
        ? { disputedAt: { $exists: true } }
        : { status: ORDER_STATUS.DISPUTED };

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("gig", "title slug")
      .populate("client", "name email")
      .populate("freelancer", "name email")
      .populate("disputeBy", "name role")
      .populate("disputeResolution.resolvedBy", "name")
      .sort({ disputedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  const payments = await Payment.find({ order: { $in: orders.map((o) => o._id) } })
    .select("order amount releasedAmount refundedAmount status provider")
    .lean();
  const payMap = new Map(payments.map((p) => [String(p.order), p]));

  return {
    disputes: orders.map((o) => ({ ...o, payment: payMap.get(String(o._id)) || null })),
    pagination: buildMeta(total, page, limit),
  };
};

export const resolveOrderDispute = async (adminUser, orderId, { resolution, note = "" }) => {
  const { order, sysMsg } = await runInTransaction(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) throw new ApiError(404, "Order not found");
    if (order.status !== ORDER_STATUS.DISPUTED) {
      throw new ApiError(409, "Only orders currently in disputed status can be resolved");
    }

    const now = new Date();
    const toStatus = resolution === "release" ? ORDER_STATUS.COMPLETED : ORDER_STATUS.CANCELLED;

    if (resolution === "release") {
      await paymentService.releaseRemaining(order._id, session);
      order.completedAt = now;
      for (const m of order.milestones) {
        if (m.status !== "completed") {
          m.status = "completed";
          m.completedAt = now;
        }
        if (!m.releasedAt) m.releasedAt = now;
      }
      await recomputeSellerStats(order.freelancer, session);
    } else {
      await paymentService.refundRemaining(order._id, session);
      order.cancelledAt = now;
      order.cancelledBy = adminUser._id;
      order.cancelReason = note || "Resolved via admin dispute refund";
    }

    order.status = toStatus;
    order.disputeResolution = {
      outcome: resolution,
      note: note || undefined,
      resolvedBy: adminUser._id,
      resolvedAt: now,
    };
    order.statusHistory.push({
      status: toStatus,
      changedBy: adminUser._id,
      note: `Dispute resolved (${resolution})${note ? `: ${note}` : ""}`,
      changedAt: now,
    });

    await order.save({ session });

    const sys = await messageService.addOrderSystemMessage(
      order,
      `Admin resolved the dispute: ${resolution === "release" ? `released ${formatMoney(order.amount)} to freelancer` : `refunded ${formatMoney(order.amount)} to client`}.`,
      session
    );

    await recordAudit(
      {
        actorId: adminUser._id,
        action: `dispute.${resolution}`,
        targetType: "order",
        targetId: order._id,
        summary: `Resolved dispute on #${order.orderNumber} via ${resolution} (${formatMoney(order.amount)})`,
        meta: { note },
      },
      session
    );

    return { order, sysMsg: sys };
  });

  emitOrderUpdated(order, order.status);
  if (sysMsg) {
    emitNewMessage({
      conversationId: sysMsg.conv._id,
      participants: sysMsg.conv.participants,
      message: sysMsg.message,
    });
  }

  const msg = `Admin resolved dispute on #${order.orderNumber}: ${resolution === "release" ? "funds released to seller" : "funds refunded to buyer"}.`;
  await Promise.all([
    createNotification({ userId: order.client, type: "dispute", title: `Dispute resolved (#${order.orderNumber})`, body: msg, link: `/orders?id=${order._id}` }),
    createNotification({ userId: order.freelancer, type: "dispute", title: `Dispute resolved (#${order.orderNumber})`, body: msg, link: `/orders?id=${order._id}` }),
  ]);

  return order;
};

/* ------------------------------ GIG MODERATION ------------------------------ */

export const listAdminGigs = async (params = {}) => {
  const { status, q } = params;
  const { page, limit, skip } = getPagination(params, { defaultLimit: 15 });
  const filter = {};
  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: rx }, { tags: rx }];
  }

  const [gigs, total] = await Promise.all([
    Gig.find(filter)
      .populate("freelancer", "name email isActive")
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Gig.countDocuments(filter),
  ]);

  return { gigs, pagination: buildMeta(total, page, limit) };
};

export const moderateGigStatus = async (adminUser, gigId, status, reason = "") => {
  const gig = await Gig.findById(gigId);
  if (!gig) throw new ApiError(404, "Gig not found");

  gig.status = status;
  await gig.save();

  await recordAudit({
    actorId: adminUser._id,
    action: `gig.${status}`,
    targetType: "gig",
    targetId: gig._id,
    summary: `Set gig "${gig.title}" to ${status}${reason ? ` (${reason})` : ""}`,
  });

  await createNotification({
    userId: gig.freelancer,
    type: "system",
    title: `Gig ${status === GIG_STATUS.PUBLISHED ? "restored" : "paused"} by moderation`,
    body: reason ? `${gig.title} — Reason: ${reason}` : gig.title,
    link: "/dashboard/gigs",
  });

  return gig;
};

/* ------------------------------ CATEGORIES ------------------------------ */

export const listAdminCategories = async () => {
  const [categories, counts] = await Promise.all([
    Category.find({}).sort({ sortOrder: 1, name: 1 }).lean(),
    Gig.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));
  return categories.map((cat) => ({ ...cat, gigCount: map.get(String(cat._id)) || 0 }));
};

export const createAdminCategory = async (adminUser, payload) => {
  try {
    const category = await Category.create(payload);
    await recordAudit({
      actorId: adminUser._id,
      action: "category.create",
      targetType: "category",
      targetId: category._id,
      summary: `Created category "${category.name}"`,
    });
    return category;
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, "A category with this name already exists");
    throw err;
  }
};

export const updateAdminCategory = async (adminUser, categoryId, payload) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  Object.assign(category, payload);
  try {
    await category.save();
  } catch (err) {
    if (err.code === 11000) throw new ApiError(409, "A category with this name already exists");
    throw err;
  }

  await recordAudit({
    actorId: adminUser._id,
    action: "category.update",
    targetType: "category",
    targetId: category._id,
    summary: `Updated category "${category.name}"`,
  });
  return category;
};

export const deleteAdminCategory = async (adminUser, categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  if (await Gig.exists({ category: categoryId })) {
    throw new ApiError(409, "Cannot delete a category that still has gigs. Deactivate it instead.");
  }

  await category.deleteOne();
  await recordAudit({
    actorId: adminUser._id,
    action: "category.delete",
    targetType: "category",
    targetId: categoryId,
    summary: `Deleted category "${category.name}"`,
  });
};

export const getAuditLogs = (params) => listAuditLogs(params);
