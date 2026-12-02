import Payment from "../models/Payment.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { ROLES } from "../utils/constants.js";
import { pick } from "../utils/pick.js";
import { getPagination, buildMeta } from "../utils/pagination.js";
import { getPaymentSummary } from "../services/paymentService.js";
import * as orderService from "../services/orderService.js";
import {
  getRazorpayClient,
  getRazorpayCredentials,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "../config/razorpay.js";


const partyField = (user) => (user.role === ROLES.FREELANCER ? "payee" : "payer");

// GET /api/payments   (meri transactions: freelancer ke liye received, client ke liye paid)
export const listPayments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 10 });
  const isFreelancer = req.user.role === ROLES.FREELANCER;

  const filter = { [partyField(req.user)]: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate("order", "orderNumber status")
      .populate(isFreelancer ? "payer" : "payee", "name avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Payment.countDocuments(filter), 
  ]);

  res.json({ success: true, data: { payments, pagination: buildMeta(total, page, limit) } });
});

// GET /api/payments/summary
export const getSummary = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await getPaymentSummary(req.user) });
});

// GET /api/payments/config
export const getPaymentConfig = asyncHandler(async (_req, res) => {
  const { keyId } = getRazorpayCredentials();
  res.json({
    success: true,
    data: {
      razorpayEnabled: isRazorpayConfigured(),
      keyId: keyId || null,
      currency: "INR",
    },
  });
});

// POST /api/payments/razorpay/order
export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const client = getRazorpayClient();
  if (!client) {
    throw new ApiError(503, "Razorpay Test Mode keys are not configured on this server. Please use Instant Demo Escrow.");
  }

  const input = pick(req.body, ["gigId", "tier", "selectedAddOns"]);
  const { gig, amount } = await orderService.computeGigOrderPricing(req.user, input);
  const amountPaise = Math.max(100, Math.round(amount * 100));

  const rzpOrder = await client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: `gc_${Date.now().toString(36)}`,
    notes: {
      gigId: String(gig._id),
      tier: input.tier,
      clientId: String(req.user._id),
    },
  });

  const { keyId } = getRazorpayCredentials();
  res.status(201).json({
    success: true,
    data: {
      keyId,
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      amountInr: amount,
      currency: rzpOrder.currency,
      gigTitle: gig.title,
    },
  });
});

// POST /api/payments/razorpay/verify
export const verifyRazorpayOrder = asyncHandler(async (req, res) => {
  const {
    gigId,
    tier,
    requirements,
    selectedAddOns,
    requirementFiles,
    idempotencyKey,
    razorpay_order_id: rzpOrderId,
    razorpay_payment_id: rzpPaymentId,
    razorpay_signature: rzpSignature,
  } = req.body;

  if (!verifyRazorpaySignature({ orderId: rzpOrderId, paymentId: rzpPaymentId, signature: rzpSignature })) {
    throw new ApiError(400, "Razorpay payment signature verification failed");
  }

  const order = await orderService.createOrder(req.user, {
    gigId,
    tier,
    requirements,
    selectedAddOns,
    requirementFiles,
    idempotencyKey,
    razorpay: {
      razorpayOrderId: rzpOrderId,
      razorpayPaymentId: rzpPaymentId,
      razorpaySignature: rzpSignature,
    },
  });

  res.status(201).json({
    success: true,
    message: "Razorpay payment verified and order placed.",
    data: { order: orderService.withProgress(order) },
  });
});