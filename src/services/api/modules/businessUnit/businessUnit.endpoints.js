// ─── businessUnit ─────────────────────────────────────────────────────────────
export const BUSINESS_UNIT_ENDPOINT = `/k2kapi/businessUnit/`;

export const BUSINESS_UNIT_OPS = {
  GET_LAND_INFO: "getFarmerLandInfo",
  GET_FARMER_ASSETS: "getFarmerAssets",
  GET_FARMER_LIVESTOCK: "getFarmerLivestock",
  GET_FARMER_SERVICES: "getFarmerServices",
  GET_FARMER_BUSINESS: "getFarmerBusiness",
  GET_UNIT_LIVESTOCK_SUMMARY: "getUnitLiveStockSummary",
  GET_UNIT_SOIL_REPORT: "getUnitSoilReport",
  GET_MEMBER_PROFILE_REPORT: "getMemberProfileReport",
  GET_UNIT_LAND_RECORDS_SUMMARY: "getUnitLandRecordsSummary",
  GET_UNIT_SUMMARY: "getUnitSummary",
  GET_FARMER_DETAILS: "getFarmerDetails",
  GET_CROPS_IN_FARM: "getCropsInFarm",
  // getAllBusinessUnitsOfUser / getAllBusinessUnits → ab units module
  // (GET /k2uApi/units/of-user/, GET /k2uApi/units/nearby/)
  GET_FPO_DIRECTORY: "getFPODirectory",
};
