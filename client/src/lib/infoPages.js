export const INFO_SECTIONS = [
  {
    group: "About",
    items: [
      {
        slug: "platform-overview",
        title: "Platform Overview",
        eyebrow: "ABOUT // ARCHITECTURE",
        summary:
          "GigCraft connects engineering teams and founders with vetted technical specialists through pre-scoped service tiers and milestone-backed demo escrow.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Contract Model", value: "3-Tier Fixed Packages (Basic, Standard, Premium)" },
          { label: "Escrow Mode", value: "Simulated Milestone-Based Escrow" },
          { label: "Communication", value: "Threaded Order Chat & Direct Inquiries" },
        ],
        sections: [
          {
            heading: "Built for Scoped Technical Delivery",
            paragraphs: [
              "Instead of open-ended bidding wars, every service on GigCraft is published with explicit deliverables, turnaround timelines, and revision quotas.",
              "Buyers compare standardized tiers side-by-side and initiate work with clear expectations from day one.",
            ],
          },
          {
            heading: "End-to-End Contract Workspace",
            paragraphs: [
              "Once an order is placed, both client and freelancer share a unified workspace featuring milestone tracking, file deliverables, revision requests, and real-time order messaging.",
            ],
          },
        ],
      },
      {
        slug: "engineering-careers",
        title: "Engineering Careers",
        eyebrow: "ABOUT // CAREERS",
        summary:
          "Explore how GigCraft designs high-output marketplace infrastructure with Next.js, Node.js, and MongoDB.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Core Stack", value: "Next.js 16, React 19, Express, MongoDB" },
          { label: "Work Style", value: "Remote-First & Async Documentation" },
          { label: "Status", value: "Open Source Portfolio Project" },
        ],
        sections: [
          {
            heading: "Engineering Culture",
            paragraphs: [
              "GigCraft is engineered with a focus on predictable API contracts, strict server-side validation, and accessible brutalist UI primitives.",
              "Freelancers looking to showcase full-stack engineering, design systems, or security auditing can publish gigs directly through the Seller Dashboard.",
            ],
          },
        ],
      },
      {
        slug: "press-media",
        title: "Press & Media",
        eyebrow: "ABOUT // MEDIA KIT",
        summary:
          "Brand specifications, architectural notes, and official references for GigCraft.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Brand Name", value: "GigCraft Marketplace" },
          { label: "Typography", value: "Space Grotesk & Geist" },
          { label: "Primary Palette", value: "#005D42 Emerald / #0B1C30 Ink" },
        ],
        sections: [
          {
            heading: "Brand & Design Identity",
            paragraphs: [
              "GigCraft pairs high-contrast technical typography with sharp geometric surfaces to prioritize readability across complex order specifications and financial ledgers.",
            ],
          },
        ],
      },
      {
        slug: "partnership-network",
        title: "Partnership Network",
        eyebrow: "ABOUT // ECOSYSTEM",
        summary:
          "Collaborating with boutique studios, technical agencies, and independent engineering collectives.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Partner Tiers", value: "Verified Agencies & Technical Leads" },
          { label: "Onboarding", value: "Portfolio & Delivery Track Record" },
          { label: "Support", value: "Dedicated Contract Standards" },
        ],
        sections: [
          {
            heading: "Agency & Studio Integration",
            paragraphs: [
              "Technical studios use GigCraft to package repeatable audits, architecture sprints, and UI system handoffs for startup and enterprise clients.",
            ],
          },
        ],
      },
    ],
  },
  {
    group: "Support",
    items: [
      {
        slug: "help-center",
        title: "Help Center",
        eyebrow: "SUPPORT // DOCUMENTATION",
        summary:
          "Guides for placing orders, managing milestones, submitting revisions, and publishing gigs.",
        updatedAt: "November 2026",
        highlights: [
          { label: "For Clients", value: "Browse Gigs -> Checkout -> Approve Deliverables" },
          { label: "For Freelancers", value: "Create Gig -> Accept Order -> Deliver Milestones" },
          { label: "Demo Credentials", value: "Password123 for all .test demo accounts" },
        ],
        sections: [
          {
            heading: "Ordering & Checkout",
            paragraphs: [
              "Select a gig, choose between Basic, Standard, or Premium packages, and provide your project requirements at checkout. Simulated escrow funds are held immediately upon order creation.",
            ],
          },
          {
            heading: "Deliveries & Revisions",
            paragraphs: [
              "When a freelancer submits deliverables, clients can either approve and release remaining funds or request a revision within the package's revision limit.",
            ],
          },
        ],
      },
      {
        slug: "escrow-dispute-desk",
        title: "Escrow Dispute Desk",
        eyebrow: "SUPPORT // RESOLUTION",
        summary:
          "How cancellations, refunds, and milestone disagreements are handled within GigCraft's simulated escrow system.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Pending Orders", value: "Full Refund on Cancellation or Rejection" },
          { label: "Milestone Escrow", value: "Partial Release Only on Client Approval" },
          { label: "Audit Trail", value: "Immutable Order & Payment Status Logs" },
        ],
        sections: [
          {
            heading: "Automated Cancellation & Refund Rules",
            paragraphs: [
              "Orders still in pending status can be cancelled by the client or rejected by the freelancer, returning 100% of simulated held funds back to the payer.",
              "For active orders with released milestones, cancelling refunds only the unreleased escrow balance while preserving completed milestone payouts.",
            ],
          },
        ],
      },
      {
        slug: "contract-standards",
        title: "Contract Standards",
        eyebrow: "SUPPORT // SPECIFICATIONS",
        summary:
          "Required clarity standards for gig deliverables, turnaround commitments, and package scopes.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Deliverable Clarity", value: "Explicit Itemized Outputs Required" },
          { label: "Delivery SLA", value: "Tracked via On-Time Delivery Rate" },
          { label: "File Formats", value: "JPG, PNG, WebP, PDF, ZIP (up to 10 MB)" },
        ],
        sections: [
          {
            heading: "Package Transparency",
            paragraphs: [
              "Every published gig defines concrete delivery days, revision allowances, and deliverables so buyers know exactly what is included before checkout.",
            ],
          },
        ],
      },
      {
        slug: "contact-support",
        title: "Contact Support",
        eyebrow: "SUPPORT // REACH OUT",
        summary:
          "Channels for reporting bugs, requesting account assistance, or flagging policy concerns.",
        updatedAt: "November 2026",
        highlights: [
          { label: "In-App Messaging", value: "Available on /messages for active contracts" },
          { label: "Review Reporting", value: "Flag button on any public review" },
          { label: "Account Controls", value: "Self-serve via Dashboard Settings" },
        ],
        sections: [
          {
            heading: "Getting Help Fast",
            paragraphs: [
              "For order-specific questions, use the embedded Order Chat inside your contract workspace on /orders so every message stays attached to the contract timeline.",
              "If you encounter inappropriate feedback on a profile or gig, use the report action directly on the review card.",
            ],
          },
        ],
      },
    ],
  },
  {
    group: "Trust & Safety",
    items: [
      {
        slug: "verified-badging",
        title: "Verified Badging",
        eyebrow: "TRUST // SELLER TIERS",
        summary:
          "How GigCraft computes dynamic seller tiers based on verified order volume, completion rates, and client ratings.",
        updatedAt: "November 2026",
        highlights: [
          { label: "New Seller", value: "Starting tier for newly onboarded specialists" },
          { label: "Level 1 / Level 2", value: "Unlocked by sustained completed orders & ratings" },
          { label: "Top Rated", value: "Highest tier for proven delivery consistency" },
        ],
        sections: [
          {
            heading: "Automated Metric Calculation",
            paragraphs: [
              "Seller badges are never purchased. The backend recalculates completed orders, average ratings, and on-time delivery percentages automatically after order completions and reviews.",
            ],
          },
        ],
      },
      {
        slug: "milestone-protection",
        title: "Milestone Protection",
        eyebrow: "TRUST // ESCROW",
        summary:
          "Staged disbursement ensures funds move only as verified project milestones are completed and approved.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Stage 1: Lock", value: "Simulated funds held at order placement" },
          { label: "Stage 2: Deliver", value: "Freelancer marks milestone or order delivered" },
          { label: "Stage 3: Release", value: "Client explicitly triggers fund release" },
        ],
        sections: [
          {
            heading: "Zero Premature Payouts",
            paragraphs: [
              "Neither party can unilaterally override escrow state transitions. Only the freelancer can submit deliverables, and only the client can approve and release funds.",
            ],
          },
        ],
      },
      {
        slug: "code-auditing",
        title: "Code Auditing",
        eyebrow: "TRUST // SECURITY",
        summary:
          "Platform-level safeguards protecting uploaded assets, user sessions, and API inputs.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Auth Sessions", value: "HTTP-only JWT Cookies + bcryptjs" },
          { label: "API Protection", value: "Helmet, Rate Limiting & Input Sanitization" },
          { label: "Media Guard", value: "Strict File Type, Size & Origin Validation" },
        ],
        sections: [
          {
            heading: "Defense-in-Depth Architecture",
            paragraphs: [
              "All mutation endpoints enforce role-based access checks, schema-level validation via express-validator, and rate limiting to prevent abuse.",
            ],
          },
        ],
      },
      {
        slug: "community-guidelines",
        title: "Community Guidelines",
        eyebrow: "TRUST // CONDUCT",
        summary:
          "Expectations for professional conduct, honest reviews, and respectful communication across the marketplace.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Reviews", value: "1 Verified Review per Completed Order" },
          { label: "Seller Replies", value: "Transparent Public Responses Allowed" },
          { label: "Moderation", value: "Reportable Reviews & Active Account Checks" },
        ],
        sections: [
          {
            heading: "Authentic Feedback Only",
            paragraphs: [
              "Reviews can only be submitted by the client after an order reaches completed status, preventing fabricated ratings from unverified accounts.",
            ],
          },
        ],
      },
    ],
  },
  {
    group: "Terms & Law",
    items: [
      {
        slug: "terms-of-service",
        title: "Terms of Service",
        eyebrow: "LEGAL // TERMS",
        summary:
          "Rules governing account registration, gig publishing, order fulfillment, and demonstration usage on GigCraft.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Environment", value: "Demonstration Marketplace Platform" },
          { label: "Account Roles", value: "Client (Buyer) and Freelancer (Seller)" },
          { label: "Eligibility", value: "Accurate registration details required" },
        ],
        sections: [
          {
            heading: "1. Platform Scope",
            paragraphs: [
              "GigCraft operates as a technical freelance marketplace demonstration platform. All escrow balances, payments, and payout ledgers are simulated for evaluation and portfolio demonstration purposes.",
            ],
          },
          {
            heading: "2. User Responsibilities",
            paragraphs: [
              "Users are responsible for safeguarding account credentials, accurately representing service deliverables, and uploading only authorized content and project files.",
            ],
          },
        ],
      },
      {
        slug: "privacy-policy",
        title: "Privacy Policy",
        eyebrow: "LEGAL // PRIVACY",
        summary:
          "How GigCraft handles account information, authentication cookies, uploaded files, and public profile visibility.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Private Fields", value: "Emails and passwords are never exposed on public profiles" },
          { label: "Session Storage", value: "HTTP-only JWT authentication cookies" },
          { label: "Account Updates", value: "Editable anytime in Dashboard Settings" },
        ],
        sections: [
          {
            heading: "1. Data We Collect",
            paragraphs: [
              "We store account details you provide during registration (name, email, country, optional company name) along with profile, gig, order, and message records created while using the app.",
            ],
          },
          {
            heading: "2. Public vs. Private Information",
            paragraphs: [
              "Freelancer public profiles display your name, avatar, professional bio, skills, portfolio items, and reviews. Private account credentials and email addresses remain restricted.",
            ],
          },
        ],
      },
      {
        slug: "escrow-agreement",
        title: "Escrow Agreement",
        eyebrow: "LEGAL // DEMO ESCROW",
        summary:
          "Terms describing how simulated funds are held, released per milestone, or refunded upon cancellation.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Real Money", value: "None — 100% Simulated Demo Ledger" },
          { label: "Hold Trigger", value: "Order Creation at Checkout" },
          { label: "Release Trigger", value: "Client Milestone / Order Approval" },
        ],
        sections: [
          {
            heading: "1. Simulated Nature of Funds",
            paragraphs: [
              "No real currency, credit card charges, or bank transfers occur on GigCraft. All monetary figures represent simulated escrow states designed to model real-world milestone protection workflows.",
            ],
          },
          {
            heading: "2. Release & Refund Mechanics",
            paragraphs: [
              "When a client places an order, the payment record enters held status. Approving individual milestones or completing the order transitions funds to released. Rejections and cancellations refund all unreleased amounts.",
            ],
          },
        ],
      },
      {
        slug: "cookie-preferences",
        title: "Cookie Preferences",
        eyebrow: "LEGAL // COOKIES",
        summary:
          "Overview of essential cookies used to keep your GigCraft session authenticated and secure.",
        updatedAt: "November 2026",
        highlights: [
          { label: "Auth Cookie", value: "Strictly Necessary HTTP-only JWT Cookie" },
          { label: "Tracking Cookies", value: "None — Zero Third-Party Ad Trackers" },
          { label: "Retention", value: "Session or 7 Days (with Remember Me)" },
        ],
        sections: [
          {
            heading: "Essential Cookies Only",
            paragraphs: [
              "GigCraft uses an HTTP-only authentication cookie solely to keep you signed in across requests and protect against cross-site script access. No advertising or cross-site tracking cookies are used.",
            ],
          },
        ],
      },
    ],
  },
];

export const ALL_INFO_PAGES = INFO_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, group: section.group }))
);

export const getInfoPage = (slug) => ALL_INFO_PAGES.find((page) => page.slug === slug) ?? null;

export const slugifyLabel = (label) =>
  label
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
