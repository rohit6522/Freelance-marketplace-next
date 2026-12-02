export const NAV_LINKS = {
  guest: [{ label: "Explore Gigs", href: "/explore" }],
  client: [
    { label: "Explore Gigs", href: "/explore" },
    { label: "My Orders", href: "/orders" },
    { label: "Messages", href: "/messages" },
    { label: "Saved Gigs", href: "/dashboard/saved" },
  ],
  freelancer: [
    { label: "Explore Gigs", href: "/explore" },
    { label: "My Orders", href: "/orders" },
    { label: "Messages", href: "/messages" },
    { label: "Dashboard", href: "/dashboard" },
  ],
  admin: [
    { label: "Explore Gigs", href: "/explore" },
    { label: "Moderation", href: "/dashboard/admin/reviews" },
    { label: "Users", href: "/dashboard/admin/users" },
    { label: "Dashboard", href: "/dashboard" },
  ],
};

export const getNavLinks = (user) => (user ? NAV_LINKS[user.role] ?? NAV_LINKS.guest : NAV_LINKS.guest);

export const isActivePath = (pathname, href) => pathname === href || pathname.startsWith(`${href}/`);

// Footer ke static columns (Categories column database se aata hai)
export const FOOTER_COLUMNS = [
  {
    title: "About",
    links: [
      { label: "Platform Overview", href: "/info/platform-overview" },
      { label: "Engineering Careers", href: "/info/engineering-careers" },
      { label: "Press & Media", href: "/info/press-media" },
      { label: "Partnership Network", href: "/info/partnership-network" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/info/help-center" },
      { label: "Escrow Dispute Desk", href: "/info/escrow-dispute-desk" },
      { label: "Contract Standards", href: "/info/contract-standards" },
      { label: "Contact Support", href: "/info/contact-support" },
    ],
  },
  {
    title: "Trust & Safety",
    links: [
      { label: "Verified Badging", href: "/info/verified-badging" },
      { label: "Milestone Protection", href: "/info/milestone-protection" },
      { label: "Code Auditing", href: "/info/code-auditing" },
      { label: "Community Guidelines", href: "/info/community-guidelines" },
    ],
  },
  {
    title: "Terms & Law",
    links: [
      { label: "Terms of Service", href: "/info/terms-of-service" },
      { label: "Privacy Policy", href: "/info/privacy-policy" },
      { label: "Escrow Agreement", href: "/info/escrow-agreement" },
      { label: "Cookie Preferences", href: "/info/cookie-preferences" },
    ],
  },
];