import { Router } from "express";
import {
  getOverview,
  listReviews,
  updateReviewVisibility,
  dismissReports,
  listUsers,
  updateUserStatus,
  listDisputes,
  resolveDispute,
  listGigs,
  updateGigStatus,
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  listAuditLogs,
} from "../controllers/adminController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParam } from "../validators/commonValidators.js";
import {
  listAdminReviewsRules,
  reviewVisibilityRules,
  listAdminUsersRules,
  userStatusRules,
  listDisputesRules,
  resolveDisputeRules,
  listAdminGigsRules,
  moderateGigRules,
  categoryRules,
  categoryUpdateRules,
  listAuditLogsRules,
} from "../validators/adminValidators.js";
import { ROLES } from "../utils/constants.js";

const router = Router();
router.use(protect, restrictTo(ROLES.ADMIN));

router.get("/overview", getOverview);

router.get("/reviews", listAdminReviewsRules, validate, listReviews);
router.patch("/reviews/:id/visibility", idParam, reviewVisibilityRules, validate, updateReviewVisibility);
router.patch("/reviews/:id/dismiss-reports", idParam, validate, dismissReports);

router.get("/users", listAdminUsersRules, validate, listUsers);
router.patch("/users/:id/status", idParam, userStatusRules, validate, updateUserStatus);

router.get("/disputes", listDisputesRules, validate, listDisputes);
router.patch("/disputes/:id/resolve", idParam, resolveDisputeRules, validate, resolveDispute);

router.get("/gigs", listAdminGigsRules, validate, listGigs);
router.patch("/gigs/:id/status", idParam, moderateGigRules, validate, updateGigStatus);

router.get("/categories", listCategories);
router.post("/categories", categoryRules, validate, createCategory);
router.patch("/categories/:id", idParam, categoryUpdateRules, validate, updateCategory);
router.delete("/categories/:id", idParam, validate, deleteCategory);

router.get("/audit-logs", listAuditLogsRules, validate, listAuditLogs);

export default router;
