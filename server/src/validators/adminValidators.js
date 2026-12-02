import { body, query } from "express-validator";
import { GIG_STATUS, ROLES } from "../utils/constants.js";

export const listAdminReviewsRules = [
  query("filter").optional().isIn(["reported", "hidden", "all"]).withMessage("Invalid review filter"),
  query("q").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const reviewVisibilityRules = [
  body("isHidden").isBoolean().withMessage("isHidden must be true or false").toBoolean(),
];

export const listAdminUsersRules = [
  query("role").optional({ values: "falsy" }).isIn(Object.values(ROLES)).withMessage("Invalid role filter"),
  query("status").optional({ values: "falsy" }).isIn(["active", "suspended"]).withMessage("Invalid status filter"),
  query("q").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const userStatusRules = [
  body("isActive").isBoolean().withMessage("isActive must be true or false").toBoolean(),
];

export const listDisputesRules = [
  query("filter").optional().isIn(["open", "resolved", "all"]),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const resolveDisputeRules = [
  body("resolution").isIn(["refund", "release"]).withMessage("Resolution must be refund or release"),
  body("note").optional().isString().trim().isLength({ max: 500 }),
];

export const listAdminGigsRules = [
  query("status").optional({ values: "falsy" }).isIn(Object.values(GIG_STATUS)),
  query("q").optional().isString().trim().isLength({ max: 100 }),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 50 }).toInt(),
];

export const moderateGigRules = [
  body("status").isIn([GIG_STATUS.PUBLISHED, GIG_STATUS.PAUSED]).withMessage("Status must be published or paused"),
  body("reason").optional().isString().trim().isLength({ max: 300 }),
];

export const categoryRules = [
  body("name").isString().trim().isLength({ min: 2, max: 60 }).withMessage("Category name must be 2 to 60 characters"),
  body("description").optional().isString().trim().isLength({ max: 300 }),
  body("icon").optional().isString().trim().isLength({ max: 60 }),
  body("isActive").optional().isBoolean().toBoolean(),
  body("sortOrder").optional().isInt({ min: 0, max: 999 }).toInt(),
];

export const categoryUpdateRules = [
  body("name").optional().isString().trim().isLength({ min: 2, max: 60 }),
  body("description").optional().isString().trim().isLength({ max: 300 }),
  body("icon").optional().isString().trim().isLength({ max: 60 }),
  body("isActive").optional().isBoolean().toBoolean(),
  body("sortOrder").optional().isInt({ min: 0, max: 999 }).toInt(),
];

export const listAuditLogsRules = [
  query("targetType").optional({ values: "falsy" }).isIn(["order", "gig", "user", "review", "category"]),
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
];
