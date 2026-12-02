import crypto from "crypto";
import User from "../models/User.js";
import FreelancerProfile from "../models/FreelancerProfile.js";
import Order from "../models/Order.js";
import Gig from "../models/Gig.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { GIG_STATUS, ORDER_STATUS, ROLES } from "../utils/constants.js";
import { FOCUS_AREAS } from "../utils/focusAreas.js";
import { runInTransaction } from "../utils/transaction.js";
import { sendTokenCookie, clearTokenCookie, signSocketToken } from "../utils/token.js";
import { sendPasswordResetEmail } from "../services/emailService.js";
import { verifyFirebaseIdToken } from "../config/firebaseAdmin.js";

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  // Sirf allowed fields lete hain (role "admin" jaisi cheez bheji bhi jaye to nahi chalegi)
  const { name, email, password, role, companyName, country, primaryFocus, marketingOptIn } = req.body;

  const user = await runInTransaction(async (session) => {
    const [created] = await User.create(
      [
        {
          name,
          email,
          password,
          role,
          companyName,
          country,
          primaryFocus: primaryFocus || undefined,
          marketingOptIn: Boolean(marketingOptIn),
          termsAcceptedAt: new Date(),
        },
      ],
      { session }
    );

    if (created.role === ROLES.FREELANCER) {
      const focus = FOCUS_AREAS[primaryFocus];
      await FreelancerProfile.create(
        [{ user: created._id, ...(focus ? { title: focus.title, skills: focus.skills } : {}) }],
        { session }
      );
    }
    return created;
  });

  sendTokenCookie(res, user._id, true);
  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: { user },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = true } = req.body;

  const user = await User.findOne({ email }).select("+password");
  const passwordOk = user && (await user.comparePassword(password));

  // Email ya password galat, dono me same message (attacker ko hint nahi milta)
  if (!passwordOk) throw new ApiError(401, "Invalid email or password");
  if (!user.isActive) throw new ApiError(403, "This account has been deactivated");

  sendTokenCookie(res, user._id, rememberMe);
  res.json({ success: true, message: "Logged in successfully", data: { user } });
});

// POST /api/auth/logout
export const logout = (req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, message: "Logged out successfully" });
};

// GET /api/auth/me  (page refresh par frontend yahi call karega)
export const getMe = asyncHandler(async (req, res) => {
  let freelancerProfile = null;

  if (req.user.role === ROLES.FREELANCER) {
    freelancerProfile = await FreelancerProfile.findOne({ user: req.user._id });
    if (!freelancerProfile) {
      freelancerProfile = await FreelancerProfile.create({ user: req.user._id });
    }
  }

  res.json({ success: true, data: { user: req.user, freelancerProfile } });
});

// PATCH /api/auth/me  (account settings)
export const updateMe = asyncHandler(async (req, res) => {
  const allowed = ["name", "country", "companyName"];
  for (const field of allowed) {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  }
  await req.user.save();

  res.json({ success: true, message: "Profile updated", data: { user: req.user } });
});

// PATCH /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  sendTokenCookie(res, user._id, true); // naya token, purane token ab invalid
  res.json({ success: true, message: "Password changed successfully" });
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  let devResetUrl;

  if (user && user.isActive) {
    const token = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
    try {
      await sendPasswordResetEmail(user, resetUrl);
      if (process.env.NODE_ENV === "development") devResetUrl = resetUrl;
    } catch (err) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(500, "Could not send reset email. Please try again later");
    }
  }

  // Email exist kare ya na kare, response same (kisi ka email guess nahi kar sakte)
  res.json({
    success: true,
    message: "If an account with that email exists, a reset link has been sent",
    ...(devResetUrl ? { devResetUrl } : {}), // sirf development me, testing ke liye
  });
});

// PATCH /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  });
  if (!user) throw new ApiError(400, "Reset link is invalid or has expired");

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendTokenCookie(res, user._id, true);
  res.json({ success: true, message: "Password reset successfully", data: { user } });
});

// GET /api/auth/socket-token
export const getSocketToken = (req, res) => {
  res.json({ success: true, data: { token: signSocketToken(req.user._id) } });
};

const ACTIVE_ORDER_STATUSES = [
  ORDER_STATUS.PENDING,
  ORDER_STATUS.IN_PROGRESS,
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.REVISION_REQUESTED,
];

// POST /api/auth/deactivate
export const deactivateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, "Password is incorrect");
  }

  if (user.role === ROLES.ADMIN) {
    const otherAdmins = await User.countDocuments({
      role: ROLES.ADMIN,
      isActive: true,
      _id: { $ne: user._id },
    });
    if (otherAdmins === 0) {
      throw new ApiError(409, "Cannot deactivate the only active admin account");
    }
  }

  const hasActiveOrders = await Order.exists({
    $or: [{ client: user._id }, { freelancer: user._id }],
    status: { $in: ACTIVE_ORDER_STATUSES },
  });
  if (hasActiveOrders) {
    throw new ApiError(409, "Please complete or cancel your active orders before deactivating your account");
  }

  await runInTransaction(async (session) => {
    await User.updateOne({ _id: user._id }, { $set: { isActive: false } }, { session });
    if (user.role === ROLES.FREELANCER) {
      await Gig.updateMany(
        { freelancer: user._id, status: GIG_STATUS.PUBLISHED },
        { $set: { status: GIG_STATUS.PAUSED } },
        { session }
      );
    }
  });

  clearTokenCookie(res);
  res.json({ success: true, message: "Your account has been deactivated" });
});

// POST /api/auth/firebase
export const firebaseAuth = asyncHandler(async (req, res) => {
  const { idToken, role } = req.body;
  const decoded = await verifyFirebaseIdToken(idToken);

  const uid = decoded.uid;
  const email = decoded.email?.toLowerCase();
  if (!email) {
    throw new ApiError(400, "Your OAuth provider did not return an email address");
  }

  const signInProvider = decoded.firebase?.sign_in_provider || "";
  const authProvider = signInProvider.includes("github") ? "github" : "google";

  let user = await User.findOne({
    $or: [{ firebaseUid: uid }, { email }],
  });

  if (user) {
    if (!user.isActive) throw new ApiError(403, "This account has been deactivated");
    if (!user.firebaseUid) {
      user.firebaseUid = uid;
      if (user.authProvider === "local") user.authProvider = authProvider;
      if (!user.avatar?.url && decoded.picture) user.avatar = { url: decoded.picture };
      await user.save();
    }
    sendTokenCookie(res, user._id, true);
    return res.json({
      success: true,
      message: "Signed in successfully",
      data: { user, needsRole: false },
    });
  }

  // First-time OAuth user: ask user to pick client vs freelancer before creating account
  if (!role) {
    return res.json({
      success: true,
      data: {
        needsRole: true,
        profile: {
          name: decoded.name || email.split("@")[0],
          email,
          avatarUrl: decoded.picture || null,
          provider: authProvider,
        },
      },
    });
  }

  const fallbackName = (decoded.name || email.split("@")[0] || "GigCraft Member").slice(0, 60);
  const safeName = fallbackName.length >= 2 ? fallbackName : `${fallbackName} User`;

  user = await runInTransaction(async (session) => {
    const [created] = await User.create(
      [
        {
          name: safeName,
          email,
          role,
          authProvider,
          firebaseUid: uid,
          avatar: decoded.picture ? { url: decoded.picture } : undefined,
          termsAcceptedAt: new Date(),
        },
      ],
      { session }
    );

    if (created.role === ROLES.FREELANCER) {
      await FreelancerProfile.create([{ user: created._id }], { session });
    }
    return created;
  });

  sendTokenCookie(res, user._id, true);
  res.status(201).json({
    success: true,
    message: "Account created successfully",
    data: { user, needsRole: false },
  });
});