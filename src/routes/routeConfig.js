export const ROUTES = {
  // ── Public ────────────────────────────────────────────────────────────────
  ENTRY: "/",
  LOGIN: "/auth/login",
  OTP: "/auth/otp",
  REGISTER: "/auth/register",
  UNITS: "/auth/units",
  UNITS_MYFPO: "/auth/units/myfpo",
  UNITS_ALLFPO: "/auth/units/allfpo",
  DASHBOARD: "/dashboard",
  DASHBOARD_UNIT: "/dashboard/:unitCode",
  DASHBOARD_UNIT_ROLE: "/dashboard/:unitCode/:role",
  MEMBER_PROFILE: "/dashboard/members/:id",

  // ── Dashboard Subsections ─────────────────────────────────────────────────
  PRODUCE: "/dashboard/produce",
  // ── Standard K2 ───────────────────────────────────────────────────────────
  HOME: "/home",
  ABOUT: "/about",
  NEWS: "/news",
  SERVICES: "/services",
  GETINTOUCH: "/getInTouch",
  FPO: "/fpo",
  FPO_COMPLIANCE: "/fpo-compliance",
  TERMS: "/terms",
  CANCELLATION: "/cancellation",
  STORE: "/store",
  DELETE_ACCOUNT: "/removeaccount",
  ACCOUNT_DELETION_REQUESTS: "/account-deletion-requests",
  BLOG: "/blog",
  BLOG_1: "/blog/1",
  BLOG_2: "/blog/2",
  BLOG_3: "/blog/3",
  BLOG_4: "/blog/4",
  BLOG_5: "/blog/5",
  BLOG_6: "/blog/6",
  EVENTS: "/events",
  SWADESHI_MELA: "/events/mela",
  SWADESHI_MELA_REGISTER: "/events/mela/register",
  SWADESHI_MELA_DASHBOARD: "/events/mela/dashboard", // sirf mela admin number
  // Purane share links / QR → naye /events/mela URLs
  OLD_SWADESHI_MELA: "/events/swadeshi-mela",
  OLD_SWADESHI_MELA_REGISTER: "/events/swadeshi-mela/register",
  MELA: "/mela", // purane share links (krishikutumb.com/mela) → SWADESHI_MELA
};

export const PUBLIC_ROUTES = [
  ROUTES.ENTRY,
  ROUTES.LOGIN,
  ROUTES.OTP,
  ROUTES.REGISTER,
  ROUTES.UNITS,
  ROUTES.UNITS_MYFPO,
  ROUTES.UNITS_ALLFPO,
];

export default ROUTES;
