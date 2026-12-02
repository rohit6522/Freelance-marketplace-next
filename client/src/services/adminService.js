import { api } from "@/lib/api";
import { buildQuery } from "@/lib/utils";

export const overview = () => api.get("/admin/overview");
export const listReviews = (params) => api.get(`/admin/reviews${buildQuery(params)}`);
export const setReviewVisibility = (id, isHidden) => api.patch(`/admin/reviews/${id}/visibility`, { isHidden });
export const dismissReports = (id) => api.patch(`/admin/reviews/${id}/dismiss-reports`);

export const listUsers = (params) => api.get(`/admin/users${buildQuery(params)}`);
export const setUserStatus = (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive });

export const listDisputes = (params) => api.get(`/admin/disputes${buildQuery(params)}`);
export const resolveDispute = (id, body) => api.patch(`/admin/disputes/${id}/resolve`, body);

export const listGigs = (params) => api.get(`/admin/gigs${buildQuery(params)}`);
export const setGigStatus = (id, body) => api.patch(`/admin/gigs/${id}/status`, body);

export const listCategories = () => api.get("/admin/categories");
export const createCategory = (body) => api.post("/admin/categories", body);
export const updateCategory = (id, body) => api.patch(`/admin/categories/${id}`, body);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`);

export const listAuditLogs = (params) => api.get(`/admin/audit-logs${buildQuery(params)}`);
