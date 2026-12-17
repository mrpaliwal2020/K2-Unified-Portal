// ─── businessUnit ─────────────────────────────────────────────────────────────
export const BUSINESS_UNIT_ENDPOINT = `/k2kapi/businessUnit/`;

export const BUSINESS_UNIT_OPS = {
  GET_LAND_INFO: "getFarmerLandInfo",
  GET_FARMER_ASSETS: "getFarmerAssets",
  GET_FARMER_LIVESTOCK: "getFarmerLivestock",
  GET_FARMER_SERVICES: "getFarmerServices",
  GET_FARMER_BUSINESS: "getFarmerBusiness",
  GET_UNIT_SOIL_REPORT: "getUnitSoilReport",
  GET_MEMBER_PROFILE_REPORT: "getMemberProfileReport",
  GET_UNIT_LAND_RECORDS_SUMMARY: "getUnitLandRecordsSummary",
  GET_FARMER_DETAILS: "getFarmerDetails",
  GET_CROPS_IN_FARM: "getCropsInFarm",
  // Moved:
  //   getAllBusinessUnitsOfUser / getAllBusinessUnits → units (of-user/, nearby/)
  //   getUnitLiveStockSummary / getUnitSummary        → units (livestock-summary/, summary/)
  //   getFPODirectory                                 → compliance (fpo-directory/)
};
