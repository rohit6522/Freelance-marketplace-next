import { Router } from "express";
import { param } from "express-validator";
import {
  startConversation, listConversations, getUnreadCount, getMessages, sendMessage, markRead,
  sendOffer, acceptOffer, declineOffer,
} from "../controllers/conversationController.js";
import { protect, restrictTo } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { messageLimiter } from "../middleware/rateLimiter.js";
import { idParam } from "../validators/commonValidators.js";
import { startConversationRules, messageRules, offerRules, pagingRules } from "../validators/conversationValidators.js";
import { ROLES } from "../utils/constants.js";

const router = Router();
router.use(protect);

const offerActionParams = [...idParam, param("messageId").isMongoId().withMessage("Invalid offer message id")];

router.get("/unread-count", getUnreadCount);
router.get("/", pagingRules, validate, listConversations);
router.post("/", startConversationRules, validate, startConversation);

router.get("/:id/messages", idParam, pagingRules, validate, getMessages);
router.post("/:id/messages", messageLimiter, idParam, messageRules, validate, sendMessage);
router.post("/:id/offers", restrictTo(ROLES.FREELANCER), messageLimiter, idParam, offerRules, validate, sendOffer);
router.post("/:id/offers/:messageId/accept", restrictTo(ROLES.CLIENT), offerActionParams, validate, acceptOffer);
router.post("/:id/offers/:messageId/decline", restrictTo(ROLES.CLIENT), offerActionParams, validate, declineOffer);
router.patch("/:id/read", idParam, validate, markRead);

export default router;