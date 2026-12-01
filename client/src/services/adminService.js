import { api } from "@/lib/api";
import { buildQuery } from "@/lib/utils";

export const overview = () => api.get("/admin/overview");
export const listReviews = (params) => api.get(`/admin/reviews${buildQuery(params)}`);
export const setReviewVisibility = (id, isHidden) => api.patch(`/admin/reviews/${id}/visibility`, { isHidden });
export const dismissReports = (id) => api.patch(`/admin/reviews/${id}/dismiss-reports`);

export const listUsers = (params) => api.get(`/admin/users${buildQuery(params)}`);
export const setUserStatus = (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive });
