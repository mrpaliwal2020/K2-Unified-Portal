import apiClient from "../../client/apiClient";
import { assertSuccessfulEnvelope } from "../../../../core/http/ApiFailure";
import { UNITS_ENDPOINTS } from "./units.endpoints";

// Response shape: { success, message, data, meta }

// ─── Helpers ──────────────────────────────────────────────────────────────────
// Naya k2uApi camelCase hi deta hai, par purane pages legacy field names
// (memberProfileId, memberFirstName, ...) padhte hain. Yeh normalizer dono
// naming ko ek hi shape me laata hai taaki Member / Dashboard / Survey /
// Inventory bina change ke chalte rahein.
const pick = (row, ...keys) => {
  for (const k of keys) {
    const v = row?.[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
};

const splitName = (full = "") => {
  const parts = String(full).trim().split(/\s+/);
  return { first: parts[0] || "", last: parts.slice(1).join(" ") };
};

export const normalizeUnitMember = (row = {}) => {
  const fullName = pick(row, "memberName", "fullName", "name");
  const split = fullName ? splitName(fullName) : { first: "", last: "" };

  const isActive = pick(row, "isActive", "active");
  const rawStatus = pick(row, "memberStatus", "status");
  const memberStatus =
    rawStatus ??
    (isActive === true || isActive === "Y" || isActive === 1
      ? "Active"
      : isActive === false || isActive === "N" || isActive === 0
        ? "Inactive"
        : "Active");

  const crops = pick(row, "scheduledCropsName", "scheduledCrops", "crops");
  const scheduledCropsName = Array.isArray(crops)
    ? crops
        .map((c) => (typeof c === "string" ? c : c?.cropName || c?.name))
        .filter(Boolean)
        .join(",")
    : crops;

  return {
    ...row,
    memberId: pick(row, "memberId", "membershipId", "id"),
    memberProfileId: pick(row, "memberProfileId", "profileId", "profile_id"),
    memberFirstName:
      pick(row, "memberFirstName", "firstName", "first_name") ?? split.first,
    memberLastName:
      pick(row, "memberLastName", "lastName", "last_name") ?? split.last,
    memberMobile: pick(row, "memberMobile", "mobileNumber", "mobile", "phone"),
    memberStatus,
    memberTypePrimary: pick(row, "memberTypePrimary", "primaryType", "role"),
    memberTypeSecondary: pick(row, "memberTypeSecondary", "secondaryType"),
    managedBy: pick(row, "managedBy", "managedByName", "manager"),
    village: pick(row, "village", "villageName", "memberVillage"),
    scheduledCropsName,
    lastUpdateDate: pick(
      row,
      "lastUpdateDate",
      "lastUpdatedDate",
      "updatedAt",
      "createdAt",
    ),
    memberImageUrl: pick(
      row,
      "memberImageUrl",
      "profileImageUrl",
      "imageUrl",
      "image",
    ),
    groupId: pick(row, "groupId"),
    unitId: pick(row, "unitId"),
    unitCode: pick(row, "unitCode"),
  };
};

// Backend list ko { data: [...] } ya { data: { results: [...] } } dono
// tarah bhej sakta hai — dono handle.
const extractList = (data) => {
  if (!data?.success) return [];
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.data?.results)) return data.data.results;
  if (Array.isArray(data.data?.members)) return data.data.members;
  return [];
};

// ─── Get My Units ─────────────────────────────────────────────────────────────
// GET /k2uApi/units/groups/my-units/?mobileNumber=&profileId=
// Purane getProfile ke `unitDetails` ki jagah. Dono params required hain.
// Row: { unitId, unitCode, unitName, unitAddress, unitType, groupId, ownerProfileId,
//        isActive, unitDetails, memberMobile, memberTypePrimary, memberTypeSecondary,
//        managedBy, lastUpdateDate, ... }
export const getMyUnits = async (profileId, mobileNumber) => {
  const { data } = await apiClient.get(UNITS_ENDPOINTS.MY_UNITS, {
    params: { profileId, mobileNumber },
  });
  const response = assertSuccessfulEnvelope(data, "getMyUnits");
  return Array.isArray(response.data) ? response.data : [];
};

// ─── Get All Business Units (nearby) ──────────────────────────────────────────
// GET /k2uApi/units/nearby/?latitude=&longitude=&unitType=
// Purane businessUnit `getAllBusinessUnits` (POST) ki jagah. Backend 500 km ke
// andar ke units nearest-first deta hai. latitude/longitude required hain, isliye
// profile me location na ho to wahi default centre bhejte hain jo backend
// (units/constants.py DEFAULT_LATITUDE/LONGITUDE) legacy getGroup ke liye use karta hai.
// unitType "NA" ya khaali = koi filter nahi.
// Row: { unitId, unitCode, unitName, unitAddress, unitType, groupId, ownerProfileId,
//        isActive, unitDetails: [{ photos, email, website, iconLink, contact }],
//        mobileNumber, distanceKm }
const DEFAULT_LATITUDE = 22.427441;
const DEFAULT_LONGITUDE = 77.002949;

const toCoordinate = (value, fallback) => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
};

export const getAllBusinessUnits = async (
  latitude = "",
  longitude = "",
  unitType = "NA",
) => {
  const params = {
    latitude: toCoordinate(latitude, DEFAULT_LATITUDE),
    longitude: toCoordinate(longitude, DEFAULT_LONGITUDE),
  };
  if (unitType && unitType !== "NA") params.unitType = unitType;

  const { data } = await apiClient.get(UNITS_ENDPOINTS.NEARBY, { params });
  const response = assertSuccessfulEnvelope(data, "getAllBusinessUnits");
  return Array.isArray(response.data) ? response.data : [];
};

// ─── Get All Business Units Of User ──────────────────────────────────────────
// GET /k2uApi/units/of-user/?profileId=
// Purane businessUnit `getAllBusinessUnitsOfUser` (POST) ki jagah.
// Row shape getMyUnits jaisa hi hai (sirf profileId se filter).
export const getAllBusinessUnitsOfUser = async (profileId) => {
  if (!profileId) return [];
  const { data } = await apiClient.get(UNITS_ENDPOINTS.OF_USER, {
    params: { profileId },
  });
  const response = assertSuccessfulEnvelope(data, "getAllBusinessUnitsOfUser");
  return Array.isArray(response.data) ? response.data : [];
};

// ─── Get Unit Members ─────────────────────────────────────────────────────────
// GET /k2uApi/units/members/?groupId=&unitId=
// Purane groupManagement `getUnitMember` (POST, groupId + unitCode) ki jagah.
// groupId required hai (backend 400 deta hai), unitId optional — na ho to
// group ke saare members aate hain.
// Return: normalized rows (legacy keys: memberId, memberProfileId,
//         memberFirstName, memberLastName, memberMobile, memberStatus,
//         memberTypePrimary, memberTypeSecondary, managedBy, village,
//         scheduledCropsName, lastUpdateDate, memberImageUrl, ...)
export const getUnitMembers = async (groupId, unitId) => {
  if (!groupId) return [];
  try {
    const params = { groupId };
    if (unitId) params.unitId = unitId;
    const { data } = await apiClient.get(UNITS_ENDPOINTS.MEMBERS, { params });
    return extractList(data).map(normalizeUnitMember);
  } catch {
    return [];
  }
};

// ─── Get Unit Members – Primary/Secondary function profiles ──────────────────
// GET /k2uApi/units/members/prisec-functions/?groupId=&unitId=
export const getUnitMemberPriSecProfiles = async (groupId, unitId) => {
  if (!groupId) return [];
  try {
    const params = { groupId };
    if (unitId) params.unitId = unitId;
    const { data } = await apiClient.get(
      UNITS_ENDPOINTS.MEMBER_PRISEC_FUNCTIONS,
      { params },
    );
    return extractList(data);
  } catch {
    return [];
  }
};

// ─── Get Unit Members – Tertiary/Fourth function profiles ────────────────────
// GET /k2uApi/units/members/terfour-functions/?groupId=&unitId=
export const getUnitMemberTriFourProfiles = async (groupId, unitId) => {
  if (!groupId) return [];
  try {
    const params = { groupId };
    if (unitId) params.unitId = unitId;
    const { data } = await apiClient.get(
      UNITS_ENDPOINTS.MEMBER_TERFOUR_FUNCTIONS,
      { params },
    );
    return extractList(data);
  } catch {
    return [];
  }
};

// ─── Get Unit Details ─────────────────────────────────────────────────────────
// GET /k2uApi/units/?unitId=&groupId=
// Purane manageProfile `getUnitDetails` (POST, unitCode + groupId) ki jagah.
// Backend unitCode se filter nahi karta — unitId na ho (purana selectedUnit) to
// groupId ke saare units laakar unitCode se match karte hain.
// Return legacy shape me ek unit (ya null): naye keys ke saath purane alias —
//   addressText → unitAddress, legacyUnitType → unitType,
//   unitStatus → isActive, contactMobile → mobileNumber,
//   unitDetails hamesha array ([{ photos, iconLink, ... }]).
const normalizeUnitDetails = (unit) => {
  const details = unit.unitDetails;
  return {
    ...unit,
    unitAddress: unit.unitAddress ?? unit.addressText ?? "",
    unitType: unit.unitType ?? unit.legacyUnitType ?? "",
    isActive:
      unit.isActive ??
      String(unit.unitStatus || "").toLowerCase() === "active",
    mobileNumber: unit.mobileNumber ?? unit.contactMobile ?? "",
    unitDetails: Array.isArray(details)
      ? details
      : details && Object.keys(details).length > 0
        ? [details]
        : [],
  };
};

export const getUnitDetails = async (unitId, groupId, unitCode) => {
  if (!unitId && !groupId) return null;
  try {
    const params = {};
    if (unitId) params.unitId = unitId;
    if (groupId) params.groupId = groupId;
    const { data } = await apiClient.get(UNITS_ENDPOINTS.LIST, { params });
    const rows = extractList(data);
    const unit =
      (unitId && rows.find((u) => String(u.unitId) === String(unitId))) ||
      (unitCode && rows.find((u) => u.unitCode === unitCode)) ||
      (unitId ? rows[0] : null);
    return unit ? normalizeUnitDetails(unit) : null;
  } catch {
    return null;
  }
};

// ─── Get Agri Business Plan ───────────────────────────────────────────────────
// GET /k2uApi/units/agribusiness-plans/?unitId=&groupId=&unitProfileId=&planVersion=
// Purane myFarm `getAgriBusinessPlan` (unitCode based) ki jagah. Charon required.
// Unit ka apna plan na ho to backend default sample plan deta hai (isSample).
// Return: pehla plan (+ isSample) ya null. assumptions/sectors/lines ab JSON
// objects/arrays aate hain (string nahi).
export const getAgriBusinessPlan = async (
  unitId,
  groupId,
  unitProfileId,
  planVersion = "1.0",
) => {
  if (!unitId || !groupId || !unitProfileId) return null;
  try {
    const { data } = await apiClient.get(UNITS_ENDPOINTS.AGRIBUSINESS_PLANS, {
      params: { unitId, groupId, unitProfileId, planVersion },
    });
    const plan = data?.success ? data.data?.plans?.[0] : null;
    return plan ? { ...plan, isSample: Boolean(data.data.isSample) } : null;
  } catch {
    return null;
  }
};

// ─── Get Unit Livestock Summary ───────────────────────────────────────────────
// GET /k2uApi/units/livestock-summary/?groupId=&unitId=
// Purane businessUnit `getUnitLiveStockSummary` ki jagah. groupId required.
// Row: { unitId, groupId, profileId, livestockType, breed, totalLivestockCount }
export const getUnitLivestockSummary = async (groupId, unitId) => {
  if (!groupId) return [];
  try {
    const params = { groupId };
    if (unitId) params.unitId = unitId;
    const { data } = await apiClient.get(UNITS_ENDPOINTS.LIVESTOCK_SUMMARY, {
      params,
    });
    return extractList(data);
  } catch {
    return [];
  }
};

// ─── Get Unit Summary ─────────────────────────────────────────────────────────
// GET /k2uApi/units/summary/?groupId=&profileId=&unitId=
// Purane businessUnit `getUnitSummary` (unitCode based) ki jagah.
// groupId + profileId required, unitId optional. Legacy key names same hain
// (header, about, Capability, commodityAndVillage, digitalInclusion, footer).
export const getUnitSummary = async (unitId, groupId, profileId) => {
  if (!groupId || !profileId) return null;
  const params = { groupId, profileId };
  if (unitId) params.unitId = unitId;
  const { data } = await apiClient.get(UNITS_ENDPOINTS.SUMMARY, { params });
  const response = assertSuccessfulEnvelope(data, "getUnitSummary");
  return response.data || null;
};
