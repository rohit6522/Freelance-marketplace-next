import User from "../models/User.js";
import Gig from "../models/Gig.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Payment from "../models/Payment.js";
import ApiError from "../utils/ApiError.js";
import { GIG_STATUS, ORDER_STATUS, PAYMENT_STATUS, ROLES } from "../utils/constants.js";
import { round2 } from "../utils/money.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import { runInTransaction } from "../utils/transaction.js";
import { recomputeGigRating } from "./reviewService.js";
import { recomputeSellerStats } from "./sellerService.js";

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
    orders: { active: activeOrders, completed: completedOrders },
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

export const setReviewVisibility = (reviewId, isHidden) =>
  runInTransaction(async (session) => {
    const review = await Review.findById(reviewId).session(session);
    if (!review) throw new ApiError(404, "Review not found");

    review.isHidden = isHidden;
    await review.save({ session });

    await recomputeGigRating(review.gig, session);
    await recomputeSellerStats(review.freelancer, session);
    return review;
  });

export const dismissReviewReports = async (reviewId) => {
  const review = await Review.findById(reviewId);
  if (!review) throw new ApiError(404, "Review not found");

  review.reports = [];
  await review.save();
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

    return target;
  });
