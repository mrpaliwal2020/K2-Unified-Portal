import { apiPost } from "../../client/apiClient";
import { GOVERNMENT_ENDPOINT, GOVERNMENT_OPS } from "./government.endpoints";

// ═══════════════════════════════════════════════════════════════════
// ─── myGovernment (LEGACY) ────────────────────────────────────────
// Baaki saari ops → compliance module (/k2uApi/compliance/...).
// Yeh teen naye backend me retire hain (compliance/urls.py "Dropped").
// ═══════════════════════════════════════════════════════════════════

// ─── Get Group By Program ─────────────────────────────────────────
export const getGroupByProgram = async (programId) => {
  const result = await apiPost(
    GOVERNMENT_ENDPOINT,
    GOVERNMENT_OPS.GET_GROUP_BY_PROGRAM,
    { programId },
  );
  if (result.success && result.data?.userList?.length > 0)
    return result.data.userList;
  return [];
};

// ─── Get Notifications ────────────────────────────────────────────
export const getNotifications = async (
  profileId,
  groupId,
  isRead = "false",
) => {
  const result = await apiPost(
    GOVERNMENT_ENDPOINT,
    GOVERNMENT_OPS.GET_NOTIFICATIONS,
    {
      profileId,
      groupId,
      isRead,
    },
  );
  if (result.success && result.data?.notificationList?.length > 0)
    return result.data.notificationList;
  return [];
};

// ─── Mark Notification Read ───────────────────────────────────────
export const markNotificationRead = async (notificationId) => {
  const result = await apiPost(
    GOVERNMENT_ENDPOINT,
    GOVERNMENT_OPS.MARK_NOTIFICATION_READ,
    { notificationId },
  );
  return result.success && result.data?.result?.toLowerCase() === "success";
};
