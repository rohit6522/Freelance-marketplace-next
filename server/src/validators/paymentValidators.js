import { body, query } from "express-validator";
import { PACKAGE_TIERS, PAYMENT_STATUS } from "../utils/constants.js";

export const listPaymentRules = [
  query("status").optional().isIn(Object.values(PAYMENT_STATUS)),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const razorpayOrderRules = [
  body("gigId").isMongoId().withMessage("A valid gig is required"),
  body("tier").isIn(PACKAGE_TIERS).withMessage("Package must be basic, standard or premium"),
  body("selectedAddOns").optional().isArray({ max: 6 }),
  body("selectedAddOns.*").isString().trim().isLength({ min: 1, max: 120 }),
];

export const razorpayVerifyRules = [
  body("gigId").isMongoId().withMessage("A valid gig is required"),
  body("tier").isIn(PACKAGE_TIERS).withMessage("Package must be basic, standard or premium"),
  body("requirements")
    .isString()
    .trim()
    .isLength({ min: 10, max: 3000 })
    .withMessage("Requirements must be 10 to 3000 characters"),
  body("selectedAddOns").optional().isArray({ max: 6 }),
  body("selectedAddOns.*").isString().trim().isLength({ min: 1, max: 120 }),
  body("requirementFiles").optional().isArray({ max: 5 }),
  body("requirementFiles.*.name").isString().trim().isLength({ min: 1, max: 120 }),
  body("requirementFiles.*.url").isString().trim().isLength({ min: 1, max: 1000 }),
  body("requirementFiles.*.publicId").optional().isString(),
  body("requirementFiles.*.size").optional().isInt({ min: 0 }).toInt(),
  body("requirementFiles.*.mimeType").optional().isString().trim().isLength({ max: 100 }),
  body("idempotencyKey").optional().isString().trim().isLength({ min: 8, max: 120 }),
  body("razorpay_order_id").isString().trim().notEmpty(),
  body("razorpay_payment_id").isString().trim().notEmpty(),
  body("razorpay_signature").isString().trim().notEmpty(),
];