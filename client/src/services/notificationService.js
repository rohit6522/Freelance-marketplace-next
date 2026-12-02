import { api } from "@/lib/api";
import { buildQuery } from "@/lib/utils";

export const list = (params) => api.get(`/notifications${buildQuery(params)}`);
export const markRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllRead = () => api.patch("/notifications/read-all");
