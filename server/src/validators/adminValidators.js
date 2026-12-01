import { body, query } from "express-validator";
import { ROLES } from "../utils/constants.js";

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
