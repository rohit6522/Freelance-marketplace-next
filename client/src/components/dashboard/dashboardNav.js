export const DASHBOARD_NAV = {
  client: [
    { label: "Overview", href: "/dashboard", icon: "space_dashboard", exact: true },
    { label: "My Orders", href: "/orders", icon: "receipt_long" },
    { label: "Saved Gigs", href: "/dashboard/saved", icon: "favorite" },
    { label: "Messages", href: "/messages", icon: "chat", badge: "messages" },
    { label: "Reviews", href: "/dashboard/reviews", icon: "rate_review" },
    { label: "Account Settings", href: "/dashboard/settings", icon: "settings" },
  ],
  freelancer: [
    { label: "Overview", href: "/dashboard", icon: "space_dashboard", exact: true },
    { label: "My Gigs", href: "/dashboard/gigs", icon: "inventory_2" },
    { label: "Create Gig", href: "/dashboard/create-gig", icon: "add_box" },
    { label: "Manage Orders", href: "/orders", icon: "receipt_long" },
    { label: "Earnings & Payouts", href: "/dashboard/earnings", icon: "payments" },
    { label: "Reviews", href: "/dashboard/reviews", icon: "rate_review" },
    { label: "Messages", href: "/messages", icon: "chat", badge: "messages" },
    { label: "Portfolio", href: "/dashboard/portfolio", icon: "folder_special" },
    { label: "Profile", href: "/dashboard/profile", icon: "badge" },
    { label: "Account Settings", href: "/dashboard/settings", icon: "settings" },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", icon: "space_dashboard", exact: true },
    { label: "Disputes", href: "/dashboard/admin/disputes", icon: "gavel" },
    { label: "Reported Reviews", href: "/dashboard/admin/reviews", icon: "flag" },
    { label: "Gig Moderation", href: "/dashboard/admin/gigs", icon: "inventory_2" },
    { label: "User Management", href: "/dashboard/admin/users", icon: "group" },
    { label: "Categories", href: "/dashboard/admin/categories", icon: "category" },
    { label: "Audit Logs", href: "/dashboard/admin/audit-logs", icon: "history" },
    { label: "Account Settings", href: "/dashboard/settings", icon: "settings" },
  ],
};

export const getDashboardNav = (role) => DASHBOARD_NAV[role] ?? DASHBOARD_NAV.client;