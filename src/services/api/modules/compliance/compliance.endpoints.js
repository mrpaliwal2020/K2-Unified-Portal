// ─── compliance (new REST API, legacy myGoverment + businessUnit getFPODirectory) ─
// Base: /k2uApi/compliance/   (vite proxy → http://43.204.64.179)
//
//   GET    /k2uApi/compliance/programs/?programType=&state=&language=          getProgram
//   GET    /k2uApi/compliance/programs/{programId}/eligibility/                getProgramEligibility
//   GET    /k2uApi/compliance/programs/{programId}/documents/                  getProgramDocument
//   POST   /k2uApi/compliance/user-documents/                                  createUserProgramDocument
//   GET    /k2uApi/compliance/user-documents/?profileId=&groupId=&unitId=      getUserProgramDocument
//   PATCH  /k2uApi/compliance/user-documents/{userProgramDocumentId}/          updateUserProgramDocument
//   POST   /k2uApi/compliance/user-documents/{userProgramDocumentId}/files/    uploadProgramDocumentFile
//   GET    /k2uApi/compliance/user-documents/{userProgramDocumentId}/files/    listProgramDocumentFiles
//   DELETE /k2uApi/compliance/files/{fileId}/                                  deleteProgramDocumentFile
//   GET    /k2uApi/compliance/dashboard/summary/?profileId=&groupId=&unitId=   getDashboardSummary
//   GET    /k2uApi/compliance/dashboard/calendar/?profileId=&groupId=&unitId=  getCalendarTasks
//   GET    /k2uApi/compliance/fpo-directory/?cin=&companyName=&state=&category=&companyStatus=&page=&pageSize=
//                                                                              getFPODirectory
//   GET    /k2uApi/compliance/fpo-directory/facets/                            getFPODirectoryFacets
export const COMPLIANCE_BASE = `/k2uApi/compliance/`;

export const COMPLIANCE_ENDPOINTS = {
  // Programs (reference catalog)
  PROGRAMS: `${COMPLIANCE_BASE}programs/`,
  PROGRAM_ELIGIBILITY: (programId) =>
    `${COMPLIANCE_BASE}programs/${programId}/eligibility/`,
  PROGRAM_DOCUMENTS: (programId) =>
    `${COMPLIANCE_BASE}programs/${programId}/documents/`,

  // User program documents
  USER_DOCUMENTS: `${COMPLIANCE_BASE}user-documents/`,
  USER_DOCUMENT_DETAIL: (id) => `${COMPLIANCE_BASE}user-documents/${id}/`,
  USER_DOCUMENT_FILES: (id) => `${COMPLIANCE_BASE}user-documents/${id}/files/`,
  FILE_DETAIL: (fileId) => `${COMPLIANCE_BASE}files/${fileId}/`,

  // Dashboard
  DASHBOARD_SUMMARY: `${COMPLIANCE_BASE}dashboard/summary/`,
  DASHBOARD_CALENDAR: `${COMPLIANCE_BASE}dashboard/calendar/`,

  // FPO directory
  FPO_DIRECTORY: `${COMPLIANCE_BASE}fpo-directory/`,
  FPO_DIRECTORY_FACETS: `${COMPLIANCE_BASE}fpo-directory/facets/`,
};

// Backend pageSize limit (compliance/constants.py MAX_PAGE_SIZE).
export const COMPLIANCE_MAX_PAGE_SIZE = 100;
