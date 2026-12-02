export const ROLES = { CLIENT: "client", FREELANCER: "freelancer", ADMIN: "admin" };

export const GIG_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  PAUSED: "paused",
};

export const PACKAGE_TIERS = ["basic", "standard", "premium"];

export const ORDER_STATUS = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  DELIVERED: "delivered",
  REVISION_REQUESTED: "revision_requested",
  DISPUTED: "disputed",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
};

// Valid status transitions. Order service (Step 5) isi ko enforce karegi.
// Kaun kaunsa transition kar sakta hai (client ya freelancer), wo bhi Step 5 me.
export const ORDER_TRANSITIONS = {
  pending: ["in_progress", "cancelled"],
  in_progress: ["delivered", "cancelled", "disputed"],
  delivered: ["completed", "revision_requested", "disputed"],
  revision_requested: ["delivered", "cancelled", "disputed"],
  disputed: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const PAYMENT_STATUS = {
  PENDING: "pending",
  HELD: "held", // simulated escrow: paisa hold hai
  RELEASED: "released",
  REFUNDED: "refunded",
  FAILED: "failed",
};


// ---- Step 5: order workflow ----

// Kaun sa role kaunsa status transition kar sakta hai
export const TRANSITION_ACTORS = {
  "pending>in_progress": [ROLES.FREELANCER],
  "pending>cancelled": [ROLES.CLIENT, ROLES.FREELANCER],
  "in_progress>delivered": [ROLES.FREELANCER],
  "in_progress>cancelled": [ROLES.FREELANCER],
  "in_progress>disputed": [ROLES.CLIENT, ROLES.FREELANCER],
  "delivered>completed": [ROLES.CLIENT],
  "delivered>revision_requested": [ROLES.CLIENT],
  "delivered>disputed": [ROLES.CLIENT, ROLES.FREELANCER],
  "revision_requested>delivered": [ROLES.FREELANCER],
  "revision_requested>cancelled": [ROLES.FREELANCER],
  "revision_requested>disputed": [ROLES.CLIENT, ROLES.FREELANCER],
  "disputed>completed": [ROLES.ADMIN],
  "disputed>cancelled": [ROLES.ADMIN],
};

// Har order ke default milestones (percent ka total 100 hai)
export const DEFAULT_MILESTONES = [
  { title: "Requirements & planning", description: "Requirements reviewed and the work plan agreed", percent: 20 },
  { title: "First draft", description: "First working draft shared for feedback", percent: 30 },
  { title: "Refinement", description: "Feedback applied and the work polished", percent: 30 },
  { title: "Final delivery", description: "Final files and handoff delivered", percent: 20 },
];


// ---- Step 6: seller tiers ----
export const SELLER_TIERS = {
  RISING_TALENT: "rising_talent",
  LEVEL_2: "level_2",
  PRO_VERIFIED: "pro_verified",
  TOP_RATED: "top_rated",
};

// Upar se neeche check hota hai, pehla match jeetta hai. Thresholds yahan badal sakte ho.
export const TIER_RULES = [
  { tier: SELLER_TIERS.TOP_RATED, minCompleted: 10, minRating: 4.8 },
  { tier: SELLER_TIERS.PRO_VERIFIED, minCompleted: 5, minRating: 4.5 },
  { tier: SELLER_TIERS.LEVEL_2, minCompleted: 2, minRating: 4.0 },
];