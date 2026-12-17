import { apiPost } from "../../client/apiClient";
import {
  BUSINESS_UNIT_ENDPOINT,
  BUSINESS_UNIT_OPS,
} from "./businessUnit.endpoints";

// getFPODirectory → compliance module (GET /k2uApi/compliance/fpo-directory/)
// getAllBusinessUnits → units module (GET /k2uApi/units/nearby/)
// getUnitLivestockSummary → units module (GET /k2uApi/units/livestock-summary/)
// getUnitSummary → units module (GET /k2uApi/units/summary/)

// ─── Get Farmer Land Info ─────────────────────────────────────────────────────
export const getFarmerLandInfo = async (profileId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_LAND_INFO,
    {
      profileid: profileId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Farmer Assets ────────────────────────────────────────────────────────
export const getFarmerAssets = async (profileId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_FARMER_ASSETS,
    {
      profileid: profileId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Farmer Livestock ─────────────────────────────────────────────────────
export const getFarmerLivestock = async (profileId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_FARMER_LIVESTOCK,
    {
      profileid: profileId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Farmer Services ──────────────────────────────────────────────────────
export const getFarmerServices = async (profileId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_FARMER_SERVICES,
    {
      profileid: profileId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Farmer Business ──────────────────────────────────────────────────────
export const getFarmerBusiness = async (profileId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_FARMER_BUSINESS,
    {
      profileid: profileId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Unit Soil Report ─────────────────────────────────────────────────────
export const getUnitSoilReport = async (unitCode, groupId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_UNIT_SOIL_REPORT,
    {
      unitCode,
      groupId,
    },
  );
  if (result.success) return result.data;
  return null;
};

// ─── Get Member Profile Report ────────────────────────────────────────────────
export const getMemberProfileReport = async (profileId, unitCode, groupId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_MEMBER_PROFILE_REPORT,
    {
      profileId,
      unitCode,
      groupId,
    },
  );
  if (result.success) return result.data;
  return null;
};

// ─── Get Unit Land Records Summary ───────────────────────────────────────────
export const getUnitLandRecordsSummary = async (unitCode, groupId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_UNIT_LAND_RECORDS_SUMMARY,
    {
      user: { unitCode, groupId },
    },
  );
  if (result.success) return result.data;
  return null;
};

// ─── Get Farmer Details ───────────────────────────────────────────────────────
export const getFarmerDetails = async (profileId, unitCode, groupId) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_FARMER_DETAILS,
    {
      profileId,
      unitCode,
      groupId,
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// ─── Get Crops In Farm ────────────────────────────────────────────────────────
export const getCropsInFarm = async (
  profileId,
  unitCode,
  groupId,
  farmId = null,
) => {
  const result = await apiPost(
    BUSINESS_UNIT_ENDPOINT,
    BUSINESS_UNIT_OPS.GET_CROPS_IN_FARM,
    {
      profileId,
      unitCode,
      groupId,
      ...(farmId && { farmId }),
    },
  );
  if (result.success && result.data?.userlist?.length > 0)
    return result.data.userlist;
  return [];
};

// getAllBusinessUnitsOfUser → units module (GET /k2uApi/units/of-user/)
