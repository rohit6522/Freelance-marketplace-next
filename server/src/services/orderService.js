import Order from "../models/Order.js";
import Gig from "../models/Gig.js";
import User from "../models/User.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import ApiError from "../utils/ApiError.js";
import {
  GIG_STATUS,
  ORDER_STATUS,
  ORDER_TRANSITIONS,
  TRANSITION_ACTORS,
  DEFAULT_MILESTONES,
  ROLES,
} from "../utils/constants.js";
import { runInTransaction } from "../utils/transaction.js";
import { splitAmount, formatMoney } from "../utils/money.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import * as paymentService from "./paymentService.js";
import * as messageService from "./messageService.js";
import { recomputeSellerStats } from "./sellerService.js";
import { buildOrderInvoicePdf } from "./invoiceService.js";
import { createNotification } from "./notificationService.js";
import { emitMessageUpdated, emitNewMessage, emitOrderUpdated } from "../socket/index.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS);

const STATUS_MESSAGES = {
  [ORDER_STATUS.IN_PROGRESS]: "Order accepted. Work has started.",
  [ORDER_STATUS.DELIVERED]: "Work delivered. Waiting for the client's review.",
  [ORDER_STATUS.REVISION_REQUESTED]: "The client requested a revision.",
  [ORDER_STATUS.DISPUTED]: "A dispute was opened on this order. An admin will review the escrow.",
  [ORDER_STATUS.COMPLETED]: "Order completed. Remaining escrow funds were released.",
  [ORDER_STATUS.CANCELLED]: "Order cancelled. Unreleased escrow funds were refunded.",
};

const getRole = (order, user) => {
  if (order.client.equals(user._id)) return ROLES.CLIENT;
  if (order.freelancer.equals(user._id)) return ROLES.FREELANCER;
  return null;
};

// Order sirf uske client ya freelancer ko milta hai. Baaki sabko 404.
const loadOrderFor = async (orderId, user, session) => {
  const order = await Order.findById(orderId).session(session || null);
  const role = order ? getRole(order, user) : null;
  if (!role) throw new ApiError(404, "Order not found");
  return { order, role };
};

// Milestones se progress percent nikalta hai (frontend progress bar ke liye)
export const withProgress = (order) => {
  const o = typeof order.toObject === "function" ? order.toObject() : order;
  const total = o.milestones?.length || 0;
  const done = o.milestones?.filter((m) => m.status === "completed").length || 0;
  return { ...o, progress: total ? Math.round((done / total) * 100) : 0 };
};

/* ------------------------------ CREATE ------------------------------ */

export const computeGigOrderPricing = async (client, { gigId, tier, selectedAddOns = [] }) => {
  const gig = await Gig.findOne({ _id: gigId, status: GIG_STATUS.PUBLISHED });
  if (!gig) throw new ApiError(404, "Gig not found or not available");
  if (gig.freelancer.equals(client._id)) {
    throw new ApiError(400, "You cannot order your own gig");
  }

  const seller = await User.findOne({ _id: gig.freelancer, isActive: true });
  if (!seller) throw new ApiError(404, "This seller is no longer available");

  const pkg = gig.packages?.[tier];
  if (!pkg) throw new ApiError(400, `This gig has no ${tier} package`);

  const pickedKeys = new Set((selectedAddOns || []).map(String));
  const resolvedAddOns = (gig.addOns || [])
    .filter((a, idx) => pickedKeys.has(String(a._id)) || pickedKeys.has(a.title) || pickedKeys.has(String(idx)))
    .map((a) => ({
      title: a.title,
      price: Number(a.price) || 0,
      deliveryDays: Number(a.deliveryDays) || 0,
    }));

  const addOnTotal = resolvedAddOns.reduce((sum, a) => sum + a.price, 0);
  const addOnDays = resolvedAddOns.reduce((sum, a) => sum + a.deliveryDays, 0);
  const amount = Math.round((Number(pkg.price) + addOnTotal) * 100) / 100;
  const deliveryDays = (Number(pkg.deliveryDays) || 1) + addOnDays;

  return { gig, pkg, resolvedAddOns, amount, deliveryDays };
};

export const createOrder = async (
  client,
  { gigId, tier, requirements, selectedAddOns = [], requirementFiles = [], idempotencyKey, razorpay = null }
) => {
  if (idempotencyKey) {
    const existingOrderId = await paymentService.findOrderByIdempotencyKey(client._id, idempotencyKey);
    if (existingOrderId) {
      const existing = await Order.findById(existingOrderId);
      if (existing) return existing;
    }
  }

  const { gig, pkg, resolvedAddOns, amount, deliveryDays } = await computeGigOrderPricing(client, {
    gigId,
    tier,
    selectedAddOns,
  });

  const amounts = splitAmount(amount, DEFAULT_MILESTONES.map((m) => m.percent));
  const milestones = DEFAULT_MILESTONES.map((m, i) => ({
    title: m.title,
    description: m.description,
    amount: amounts[i],
    status: "upcoming",
  }));

  const isUnlimited = Boolean(pkg.unlimitedRevisions || pkg.revisions === -1);
  const paymentProvider = razorpay ? "razorpay" : "simulated";

  const { order, sysMsg } = await runInTransaction(async (session) => {
    const [created] = await Order.create(
      [
        {
          gig: gig._id,
          client: client._id,
          freelancer: gig.freelancer,
          selectedPackage: {
            tier,
            name: pkg.name,
            deliveryDays,
            revisions: isUnlimited ? -1 : pkg.revisions || 0,
            unlimitedRevisions: isUnlimited,
            features: [...(pkg.features || [])],
          },
          selectedAddOns: resolvedAddOns,
          paymentProvider,
          amount,
          requirements,
          requirementFiles: requirementFiles.slice(0, 5),
          status: ORDER_STATUS.PENDING,
          statusHistory: [
            {
              status: ORDER_STATUS.PENDING,
              changedBy: client._id,
              note: razorpay ? "Order placed via Razorpay Test Mode" : "Order placed (Instant Demo Escrow)",
            },
          ],
          milestones,
        },
      ],
      { session }
    );

    if (razorpay) {
      await paymentService.createRazorpayPayment(created, { ...razorpay, idempotencyKey }, session);
    } else {
      await paymentService.createSimulatedPayment(created, session, { idempotencyKey });
    }

    const sys = await messageService.addOrderSystemMessage(
      created,
      `Order ${created.orderNumber} placed (${razorpay ? "Razorpay Test Mode" : "Demo Escrow"}). ${formatMoney(created.amount)} held in escrow.`,
      session
    );
    return { order: created, sysMsg: sys };
  });

  emitOrderUpdated(order, "created");
  if (sysMsg) {
    emitNewMessage({
      conversationId: sysMsg.conv._id,
      participants: sysMsg.conv.participants,
      message: sysMsg.message,
    });
  }
  await createNotification({
    userId: order.freelancer,
    type: "order",
    title: `New order #${order.orderNumber}`,
    body: `${client.name} placed a ${tier} order (${formatMoney(order.amount)}).`,
    link: `/orders?id=${order._id}`,
  });
  return order;
};

export const acceptCustomOfferOrder = async (client, conversationId, messageId) => {
  if (client.role !== ROLES.CLIENT) {
    throw new ApiError(403, "Only clients can accept custom offers");
  }

  const { conv, message, order, sysMsg } = await runInTransaction(async (session) => {
    const conv = await Conversation.findOne({ _id: conversationId, participants: client._id }).session(session);
    if (!conv) throw new ApiError(404, "Conversation not found");

    const message = await Message.findOne({ _id: messageId, conversation: conv._id, type: "offer" }).session(session);
    if (!message || !message.offer) throw new ApiError(404, "Custom offer not found");
    if (message.offer.status !== "pending") {
      throw new ApiError(409, `This offer has already been ${message.offer.status}`);
    }

    const offer = message.offer;
    const freelancerId = offer.freelancer || message.sender;
    const amount = Number(offer.price);
    const deliveryDays = Number(offer.deliveryDays) || 3;
    const isUnlimited = offer.revisions === -1;
    const amounts = splitAmount(amount, DEFAULT_MILESTONES.map((m) => m.percent));
    const milestones = DEFAULT_MILESTONES.map((m, i) => ({
      title: m.title,
      description: m.description,
      amount: amounts[i],
      status: "upcoming",
    }));

    const requirementsText = offer.description?.trim()
      ? `${offer.title}\n\n${offer.description.trim()}`
      : `Custom offer accepted: ${offer.title}`;

    const [createdOrder] = await Order.create(
      [
        {
          gig: offer.gig || conv.gig || undefined,
          client: client._id,
          freelancer: freelancerId,
          selectedPackage: {
            tier: "standard",
            name: offer.title.slice(0, 60),
            deliveryDays,
            revisions: isUnlimited ? -1 : offer.revisions ?? 1,
            unlimitedRevisions: isUnlimited,
            features: [],
          },
          paymentProvider: "simulated",
          amount,
          requirements: requirementsText.length >= 10 ? requirementsText : `${requirementsText} (Custom Offer)`,
          status: ORDER_STATUS.PENDING,
          statusHistory: [
            { status: ORDER_STATUS.PENDING, changedBy: client._id, note: "Order created from Custom Offer" },
          ],
          milestones,
        },
      ],
      { session }
    );

    await paymentService.createSimulatedPayment(createdOrder, session);

    message.offer.status = "accepted";
    message.offer.order = createdOrder._id;
    await message.save({ session });

    const sys = await messageService.addOrderSystemMessage(
      createdOrder,
      `Custom offer "${offer.title}" accepted! Order ${createdOrder.orderNumber} (${formatMoney(createdOrder.amount)}) held in demo escrow.`,
      session
    );
    return { conv, message, order: createdOrder, sysMsg: sys };
  });

  await message.populate("sender", "name avatar");
  emitMessageUpdated({ conversationId: conv._id, message });
  emitOrderUpdated(order, "created");
  if (sysMsg) {
    emitNewMessage({
      conversationId: sysMsg.conv._id,
      participants: sysMsg.conv.participants,
      message: sysMsg.message,
    });
  }
  await createNotification({
    userId: order.freelancer,
    type: "offer",
    title: `Custom offer accepted (#${order.orderNumber})`,
    body: `${client.name} accepted your custom offer for ${formatMoney(order.amount)}.`,
    link: `/orders?id=${order._id}`,
  });

  return { message, order: withProgress(order) };
};

/* -------------------------- STATUS TRANSITIONS -------------------------- */

export const changeStatus = async ({ orderId, user, toStatus, payload = {}, allowedFrom }) => {
  const { order, sysMsg } = await runInTransaction(async (session) => {
    const { order, role } = await loadOrderFor(orderId, user, session);
    const from = order.status;

    if (allowedFrom && !allowedFrom.includes(from)) {
      throw new ApiError(409, `This action is not available while the order is ${from.replace("_", " ")}`);
    }
    if (!ORDER_TRANSITIONS[from]?.includes(toStatus)) {
      throw new ApiError(409, `Order cannot move from "${from}" to "${toStatus}"`);
    }
    if (!TRANSITION_ACTORS[`${from}>${toStatus}`]?.includes(role)) {
      throw new ApiError(403, `A ${role} cannot move an order from "${from}" to "${toStatus}"`);
    }

    const now = new Date();

    switch (toStatus) {
      case ORDER_STATUS.IN_PROGRESS: {
        order.startedAt = now;
        order.dueDate = addDays(now, order.selectedPackage.deliveryDays);

        // Milestone due dates: package ki delivery window me paise ke hisaab se failaye
        let cumulative = 0;
        for (const m of order.milestones) {
          cumulative += m.amount;
          m.dueDate = addDays(now, order.selectedPackage.deliveryDays * (cumulative / order.amount));
        }
        if (order.milestones.length) order.milestones[0].status = "current";
        break;
      }

      case ORDER_STATUS.DELIVERED: {
        order.deliveries.push({ message: payload.message, files: payload.files || [], deliveredAt: now });
        // On-time stats ke liye pehli delivery ka time rakhte hain (revision ke baad late nahi ginte)
        if (!order.deliveredAt) order.deliveredAt = now;
        // Final delivery ka matlab: bache hue milestones bhi poore
        for (const m of order.milestones) {
          if (m.status !== "completed") {
            m.status = "completed";
            m.completedAt = now;
          }
        }
        break;
      }

      case ORDER_STATUS.REVISION_REQUESTED: {
        const pkg = order.selectedPackage;
        const isUnlimited = Boolean(pkg.unlimitedRevisions || pkg.revisions === -1);
        if (!isUnlimited && order.revisionsUsed >= pkg.revisions) {
          throw new ApiError(400, "No revisions are left in this package");
        }
        order.revisionsUsed += 1;
        order.revisionRequests.push({ message: payload.message, requestedAt: now });
        break;
      }

      case ORDER_STATUS.DISPUTED: {
        order.disputedAt = now;
        order.disputeBy = user._id;
        order.disputeReason = payload.reason;
        break;
      }

      case ORDER_STATUS.COMPLETED: {
        order.completedAt = now;
        await paymentService.releaseRemaining(order._id, session);
        for (const m of order.milestones) {
          if (m.status !== "completed") {
            m.status = "completed";
            m.completedAt = now;
          }
          if (!m.releasedAt) m.releasedAt = now;
        }
        break;
      }

      case ORDER_STATUS.CANCELLED: {
        order.cancelledAt = now;
        order.cancelledBy = user._id;
        order.cancelReason = payload.reason;
        await paymentService.refundRemaining(order._id, session);
        break;
      }
    }

    order.status = toStatus;
    order.statusHistory.push({
      status: toStatus,
      changedBy: user._id,
      note: payload.note,
      changedAt: now,
    });

    await order.save({ session });

    const sys = await messageService.addOrderSystemMessage(order, STATUS_MESSAGES[toStatus], session);
    if (toStatus === ORDER_STATUS.COMPLETED) {
      await recomputeSellerStats(order.freelancer, session);
    }
    return { order, sysMsg: sys };
  });

  emitOrderUpdated(order, toStatus);
  if (sysMsg) {
    emitNewMessage({
      conversationId: sysMsg.conv._id,
      participants: sysMsg.conv.participants,
      message: sysMsg.message,
    });
  }
  const recipientId = order.client.equals(user._id) ? order.freelancer : order.client;
  await createNotification({
    userId: recipientId,
    type: toStatus === ORDER_STATUS.DISPUTED ? "dispute" : "order",
    title: `Order #${order.orderNumber} ${toStatus.replace(/_/g, " ")}`,
    body: STATUS_MESSAGES[toStatus] || `Status updated to ${toStatus}.`,
    link: `/orders?id=${order._id}`,
  });
  return order;
};

/* ------------------------------ MILESTONES ------------------------------ */

// Freelancer: current milestone ko complete mark kare (progress update)
export const completeMilestone = async ({ orderId, milestoneId, user }) => {
  const order = await runInTransaction(async (session) => {
    const { order, role } = await loadOrderFor(orderId, user, session);

    if (role !== ROLES.FREELANCER) {
      throw new ApiError(403, "Only the freelancer can update milestone progress");
    }
    if (order.status !== ORDER_STATUS.IN_PROGRESS) {
      throw new ApiError(409, "Milestones can only be updated while the order is in progress");
    }

    const index = order.milestones.findIndex((m) => m._id.equals(milestoneId));
    if (index === -1) throw new ApiError(404, "Milestone not found");

    const milestone = order.milestones[index];
    if (milestone.status !== "current") {
      throw new ApiError(409, "Only the current milestone can be completed");
    }

    milestone.status = "completed";
    milestone.completedAt = new Date();
    const next = order.milestones[index + 1];
    if (next) next.status = "current";

    await order.save({ session });
    return order;
  });

  emitOrderUpdated(order, "milestone_completed");
  return order;
};

// Client: completed milestone ka paisa freelancer ko release (simulated)
export const releaseMilestone = async ({ orderId, milestoneId, user }) => {
  const { order, sysMsg } = await runInTransaction(async (session) => {
    const { order, role } = await loadOrderFor(orderId, user, session);

    if (role !== ROLES.CLIENT) {
      throw new ApiError(403, "Only the client can release milestone funds");
    }
    const allowed = [ORDER_STATUS.IN_PROGRESS, ORDER_STATUS.DELIVERED, ORDER_STATUS.REVISION_REQUESTED];
    if (!allowed.includes(order.status)) {
      throw new ApiError(409, "Funds cannot be released for an order in this status");
    }

    const milestone = order.milestones.find((m) => m._id.equals(milestoneId));
    if (!milestone) throw new ApiError(404, "Milestone not found");
    if (milestone.status !== "completed") {
      throw new ApiError(409, "This milestone is not completed yet");
    }
    if (milestone.releasedAt) {
      throw new ApiError(409, "Funds for this milestone are already released");
    }

    await paymentService.releaseFunds(order._id, milestone.amount, session);
    milestone.releasedAt = new Date();

    await order.save({ session });

    const number = order.milestones.findIndex((m) => m._id.equals(milestoneId)) + 1;
    const sys = await messageService.addOrderSystemMessage(
      order,
      `Milestone ${number} funds (${formatMoney(milestone.amount)}) released from demo escrow (simulated).`,
      session
    );
    return { order, sysMsg: sys };
  });

  emitOrderUpdated(order, "milestone_released");
  if (sysMsg) {
    emitNewMessage({
      conversationId: sysMsg.conv._id,
      participants: sysMsg.conv.participants,
      message: sysMsg.message,
    });
  }
  return order;
};

/* ------------------------------ READ ------------------------------ */

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  amount_desc: { amount: -1, _id: 1 },
};

// Client ko uske orders, freelancer ko uske orders. Role se apne aap decide hota hai.
export const listOrders = async (user, params = {}) => {
  const { page, limit, skip } = getPagination(params, { defaultLimit: 10 });
  const ownerField = user.role === ROLES.FREELANCER ? "freelancer" : "client";
  const base = { [ownerField]: user._id };
  const filter = { ...base };

  if (params.status) filter.status = params.status;

  if (params.q) {
    const rx = new RegExp(escapeRegex(params.q), "i");
    const gigs = await Gig.find({ title: rx }).select("_id").limit(200).lean();
    filter.$or = [{ orderNumber: rx }, { gig: { $in: gigs.map((g) => g._id) } }];
  }

  const [orders, total, grouped] = await Promise.all([
    Order.find(filter)
      .select("-deliveries -statusHistory -revisionRequests -requirements -requirementFiles")
      .populate("gig", "title slug images")
      .populate("client", "name avatar companyName")
      .populate("freelancer", "name avatar")
      .sort(SORTS[params.sort] || SORTS.newest)
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
    Order.aggregate([{ $match: base }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  // Tabs ke liye counts (All, In Progress, Delivered, Completed...)
  const counts = Object.fromEntries(Object.values(ORDER_STATUS).map((s) => [s, 0]));
  let all = 0;
  for (const g of grouped) {
    counts[g._id] = g.count;
    all += g.count;
  }

  return {
    orders: orders.map(withProgress),
    pagination: buildMeta(total, page, limit),
    counts: { all, ...counts },
  };
};

export const getOrderDetails = async (orderId, user) => {
  const { order, role } = await loadOrderFor(orderId, user);

  await order.populate([
    { path: "gig", select: "title slug images" },
    { path: "client", select: "name avatar companyName country" },
    { path: "freelancer", select: "name avatar country" },
  ]);

  const payment = await paymentService.getPaymentForOrder(order._id);
  return { order: withProgress(order), payment, viewerRole: role };
};

export const getOrderInvoiceBuffer = async (orderId, user) => {
  const { order } = await loadOrderFor(orderId, user);
  await order.populate([
    { path: "gig", select: "title slug" },
    { path: "client", select: "name companyName country" },
    { path: "freelancer", select: "name country" },
  ]);
  const payment = await paymentService.getPaymentForOrder(order._id);
  const buffer = await buildOrderInvoicePdf(order, payment);
  return { order, buffer };
};