// ─── myGoverment (LEGACY) ─────────────────────────────────────────────────────
// Programs, user documents, files, dashboard summary, calendar tasks ab
// compliance module me hain (GET/POST /k2uApi/compliance/...).
// Yahan sirf woh bache hain jo naye backend me retire ho gaye (koi naya endpoint
// nahi): getGroupByProgram, getNotifications, markNotificationRead.
export const GOVERNMENT_ENDPOINT = `/k2kapi/myGoverment/`;

export const GOVERNMENT_OPS = {
  GET_GROUP_BY_PROGRAM: "getGroupByProgram",
  GET_NOTIFICATIONS: "getNotifications",
  MARK_NOTIFICATION_READ: "markNotificationRead",
};
