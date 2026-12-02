import { api } from "@/lib/api";
import { buildQuery } from "@/lib/utils";

export const getConfig = () => api.get("/payments/config");
export const getSummary = () => api.get("/payments/summary");
export const list = (params) => api.get(`/payments${buildQuery(params)}`);
export const createRazorpayOrder = (body) => api.post("/payments/razorpay/order", body);
export const verifyRazorpayOrder = (body) => api.post("/payments/razorpay/verify", body);