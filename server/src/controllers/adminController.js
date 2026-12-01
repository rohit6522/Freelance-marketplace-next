import asyncHandler from "../utils/asyncHandler.js";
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
  const review = await adminService.setReviewVisibility(req.params.id, req.body.isHidden);
  res.json({
    success: true,
    message: review.isHidden ? "Review hidden from public view" : "Review restored to public view",
    data: { review },
  });
});

// PATCH /api/admin/reviews/:id/dismiss-reports
export const dismissReports = asyncHandler(async (req, res) => {
  const review = await adminService.dismissReviewReports(req.params.id);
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
