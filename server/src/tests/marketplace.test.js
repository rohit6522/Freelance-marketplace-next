import test from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { levenshtein, findDidYouMean } from "../utils/levenshtein.js";
import { verifyRazorpaySignature } from "../config/razorpay.js";
import { ORDER_STATUS, ORDER_TRANSITIONS, TRANSITION_ACTORS, ROLES } from "../utils/constants.js";
import { isAllowedMediaUrl } from "../utils/mediaUrl.js";

test("levenshtein & findDidYouMean suggest close marketplace queries", () => {
  assert.equal(levenshtein("react", "react"), 0);
  assert.equal(levenshtein("figma", "figna"), 1);

  const suggestion = findDidYouMean("nxtjs", ["Next.js", "Web Development", "UI/UX Design"]);
  assert.equal(suggestion, "Next.js");

  const none = findDidYouMean("a", ["Next.js", "Web Development"]);
  assert.equal(none, null);
});

test("verifyRazorpaySignature validates HMAC-SHA256 digests in constant time", () => {
  const secret = "rzp_test_secret_123";
  const orderId = "order_Test123";
  const paymentId = "pay_Test456";
  const validSig = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  assert.equal(verifyRazorpaySignature({ orderId, paymentId, signature: validSig, secret }), true);
  assert.equal(verifyRazorpaySignature({ orderId, paymentId, signature: "0".repeat(64), secret }), false);
  assert.equal(verifyRazorpaySignature({ orderId, paymentId, signature: "", secret }), false);
});

test("order state machine enforces dispute transitions & admin resolution actors", () => {
  assert.ok(ORDER_TRANSITIONS[ORDER_STATUS.IN_PROGRESS].includes(ORDER_STATUS.DISPUTED));
  assert.ok(ORDER_TRANSITIONS[ORDER_STATUS.DELIVERED].includes(ORDER_STATUS.DISPUTED));
  assert.deepEqual(ORDER_TRANSITIONS[ORDER_STATUS.DISPUTED], [
    ORDER_STATUS.COMPLETED,
    ORDER_STATUS.CANCELLED,
  ]);

  assert.deepEqual(TRANSITION_ACTORS["disputed>completed"], [ROLES.ADMIN]);
  assert.deepEqual(TRANSITION_ACTORS["disputed>cancelled"], [ROLES.ADMIN]);
  assert.ok(TRANSITION_ACTORS["in_progress>disputed"].includes(ROLES.CLIENT));
  assert.ok(TRANSITION_ACTORS["in_progress>disputed"].includes(ROLES.FREELANCER));
});

test("isAllowedMediaUrl permits relative uploads & https CDN URLs while rejecting unsafe hosts/schemes", () => {
  assert.equal(isAllowedMediaUrl("/uploads/demo-123.png"), true);
  assert.equal(isAllowedMediaUrl("https://res.cloudinary.com/demo/image/upload/sample.jpg"), true);
  assert.equal(isAllowedMediaUrl("https://images.unsplash.com/photo-123"), true);
  assert.equal(isAllowedMediaUrl("javascript:alert(1)"), false);
  assert.equal(isAllowedMediaUrl("https://127.0.0.1/evil.png"), false);
  assert.equal(isAllowedMediaUrl("https://localhost/test.png"), false);
});
