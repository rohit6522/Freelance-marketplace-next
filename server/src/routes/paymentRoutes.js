import { Router } from "express";
import {
  listPayments,
  getSummary,
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayOrder,
} from "../controllers/paymentController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { checkoutLimiter } from "../middleware/rateLimiter.js";
import {
  listPaymentRules,
  razorpayOrderRules,
  razorpayVerifyRules,
} from "../validators/paymentValidators.js";
import { ROLES } from "../utils/constants.js";

const router = Router();
router.use(protect);

router.get("/config", getPaymentConfig);
router.get("/summary", getSummary);
router.get("/", listPaymentRules, validate, listPayments);

router.post("/razorpay/order", restrictTo(ROLES.CLIENT), checkoutLimiter, razorpayOrderRules, validate, createRazorpayOrder);
router.post("/razorpay/verify", restrictTo(ROLES.CLIENT), checkoutLimiter, razorpayVerifyRules, validate, verifyRazorpayOrder);

export default router;