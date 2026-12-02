import asyncHandler from "../utils/asyncHandler.js";
import { pick } from "../utils/pick.js";
import * as adminService from "../services/adminService.js";

// GET /api/admin/overview
export const getOverview = asyncHandler(async (req, res) => {
  const data = await adminService.getAdminOverview();
  res.json({ success: true, data });
});

// GET /api/admin/reviews
export const listReviews = asyncHandler(async (req, res) => {
  const data = await adminService.listModerationReviews(req.query);
  res.json({ success: true, data });
});

// PATCH /api/admin/reviews/:id/visibility
export const updateReviewVisibility = asyncHandler(async (req, res) => {
  const review = await adminService.setReviewVisibility(req.user, req.params.id, req.body.isHidden);
  res.json({
    success: true,
    message: review.isHidden ? "Review hidden from public view" : "Review restored to public view",
    data: { review },
  });
});

// PATCH /api/admin/reviews/:id/dismiss-reports
export const dismissReports = asyncHandler(async (req, res) => {
  const review = await adminService.dismissReviewReports(req.user, req.params.id);
  res.json({
    success: true,
    message: "Reports dismissed",
    data: { review },
  });
});

// GET /api/admin/users
export const listUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminUsers(req.query);
  res.json({ success: true, data });
});

// PATCH /api/admin/users/:id/status
export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.setUserStatus(req.user, req.params.id, req.body.isActive);
  res.json({
    success: true,
    message: user.isActive ? `${user.name}'s account has been reactivated` : `${user.name}'s account has been suspended`,
    data: { user },
  });
});

// GET /api/admin/disputes
export const listDisputes = asyncHandler(async (req, res) => {
  const data = await adminService.listDisputedOrders(req.query);
  res.json({ success: true, data });
});

// PATCH /api/admin/disputes/:id/resolve
export const resolveDispute = asyncHandler(async (req, res) => {
  const order = await adminService.resolveOrderDispute(req.user, req.params.id, {
    resolution: req.body.resolution,
    note: req.body.note,
  });
  res.json({
    success: true,
    message: `Dispute resolved (${req.body.resolution})`,
    data: { order },
  });
});

// GET /api/admin/gigs
export const listGigs = asyncHandler(async (req, res) => {
  const data = await adminService.listAdminGigs(req.query);
  res.json({ success: true, data });
});

// PATCH /api/admin/gigs/:id/status
export const updateGigStatus = asyncHandler(async (req, res) => {
  const gig = await adminService.moderateGigStatus(req.user, req.params.id, req.body.status, req.body.reason);
  res.json({
    success: true,
    message: `Gig ${gig.status === "published" ? "published" : "paused"}`,
    data: { gig },
  });
});

// GET /api/admin/categories
export const listCategories = asyncHandler(async (_req, res) => {
  const categories = await adminService.listAdminCategories();
  res.json({ success: true, data: { categories } });
});

// POST /api/admin/categories
export const createCategory = asyncHandler(async (req, res) => {
  const payload = pick(req.body, ["name", "description", "icon", "isActive", "sortOrder"]);
  const category = await adminService.createAdminCategory(req.user, payload);
  res.status(201).json({ success: true, message: "Category created", data: { category } });
});

// PATCH /api/admin/categories/:id
export const updateCategory = asyncHandler(async (req, res) => {
  const payload = pick(req.body, ["name", "description", "icon", "isActive", "sortOrder"]);
  const category = await adminService.updateAdminCategory(req.user, req.params.id, payload);
  res.json({ success: true, message: "Category updated", data: { category } });
});

// DELETE /api/admin/categories/:id
export const deleteCategory = asyncHandler(async (req, res) => {
  await adminService.deleteAdminCategory(req.user, req.params.id);
  res.json({ success: true, message: "Category deleted" });
});

// GET /api/admin/audit-logs
export const listAuditLogs = asyncHandler(async (req, res) => {
  const data = await adminService.getAuditLogs(req.query);
  res.json({ success: true, data });
});
