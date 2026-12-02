import crypto from "crypto";
import Razorpay from "razorpay";

let cachedClient = null;
let cachedKeyPair = "";

export const getRazorpayCredentials = () => ({
  keyId: process.env.RAZORPAY_KEY_ID || "",
  keySecret: process.env.RAZORPAY_KEY_SECRET || "",
});

export const isRazorpayConfigured = () => {
  const { keyId, keySecret } = getRazorpayCredentials();
  return Boolean(keyId && keySecret);
};

export const getRazorpayClient = () => {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) return null;
  const sig = `${keyId}:${keySecret}`;
  if (!cachedClient || cachedKeyPair !== sig) {
    cachedClient = new Razorpay({ key_id: keyId, key_secret: keySecret });
    cachedKeyPair = sig;
  }
  return cachedClient;
};

/**
 * Verifies a Razorpay Checkout signature using HMAC-SHA256 and constant-time comparison.
 */
export const verifyRazorpaySignature = ({ orderId, paymentId, signature, secret = getRazorpayCredentials().keySecret }) => {
  if (!orderId || !paymentId || !signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(String(signature), "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
};
