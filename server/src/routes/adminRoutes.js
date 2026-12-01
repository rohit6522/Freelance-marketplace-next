import { Router } from "express";
import {
  getOverview,
  listReviews,
  updateReviewVisibility,
  dismissReports,
  listUsers,
  updateUserStatus,
} from "../controllers/adminController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { idParam } from "../validators/commonValidators.js";
import {
  listAdminReviewsRules,
  reviewVisibilityRules,
  listAdminUsersRules,
  userStatusRules,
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

export default router;
