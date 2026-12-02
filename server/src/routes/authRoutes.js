import { Router } from "express";
import {
  register, login, logout, getMe, updateMe,
  changePassword, forgotPassword, resetPassword,
  deactivateMe, getSocketToken, firebaseAuth,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rateLimiter.js";
import {
  registerRules, loginRules, forgotPasswordRules,
  resetPasswordRules, changePasswordRules, updateMeRules, deactivateRules, firebaseAuthRules,
} from "../validators/authValidators.js";

const router = Router();

router.post("/register", authLimiter, registerRules, validate, register);
router.post("/login", authLimiter, loginRules, validate, login);
router.post("/firebase", authLimiter, firebaseAuthRules, validate, firebaseAuth);
router.post("/logout", logout);
router.post("/forgot-password", authLimiter, forgotPasswordRules, validate, forgotPassword);
router.patch("/reset-password/:token", authLimiter, resetPasswordRules, validate, resetPassword);

router.get("/me", protect, getMe);
router.get("/socket-token", protect, getSocketToken);
router.patch("/me", protect, updateMeRules, validate, updateMe);
router.patch("/change-password", protect, authLimiter, changePasswordRules, validate, changePassword);
router.post("/deactivate", protect, authLimiter, deactivateRules, validate, deactivateMe);

export default router;