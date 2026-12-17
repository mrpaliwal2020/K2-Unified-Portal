import apiClient from "../../client/apiClient";
import { assertSuccessfulEnvelope } from "../../../../core/http/ApiFailure";
import {
  COMPLIANCE_ENDPOINTS,
  COMPLIANCE_MAX_PAGE_SIZE,
} from "./compliance.endpoints";

// Response shape: { success, message, data, meta }
// Purane myGoverment calls ki jagah. Function names / return shapes legacy jaise
// hi rakhe hain taaki Compliance / Eligibility / FPODirectory pages chalte rahein.

// ─── Helpers ──────────────────────────────────────────────────────────────────
const asList = (data) => (Array.isArray(data?.data) ? data.data : []);

// Backend {} na bheje, sirf filled params bhejte hain.
const compact = (obj) =>
  Object.fromEntries(
    Object.entries(obj).filter(
      ([, v]) => v !== undefined && v !== null && v !== "",
    ),
  );

// Read calls: error par empty fallback (purane apiPost jaisa behaviour).
const safeGet = async (url, params, fallback) => {
  try {
    const { data } = await apiClient.get(url, { params: compact(params) });
    return data?.success ? data : fallback;
  } catch {
    return fallback;
  }
};

// Write calls: ApiFailure ka message + fieldErrors ek string me.
const toErrorMessage = (error, fallback) => {
  const fieldErrors = Object.entries(error?.fieldErrors || {})
    .map(([field, msg]) => `${field}: ${msg}`)
    .join(", ");
  const message = error?.message || fallback;
  return fieldErrors ? `${message} (${fieldErrors})` : message;
};

// Legacy row `id` padhta tha; naya backend `userProgramDocumentId` deta hai.
const withDocumentId = (row) => ({ ...row, id: row.userProgramDocumentId });

// ═══════════════════════════════════════════════════════════════════
// ─── PROGRAMS ─────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════

const LANGUAGE_MAP = { en: "ENGLISH", hi: "HINDI" };

const isUnset = (v) => !v || String(v).trim().toUpperCase() === "NA";
const yesNo = (flag) => (flag ? "Yes" : "No");

// ─── Get Program ──────────────────────────────────────────────────────────────
// GET /k2uApi/compliance/programs/?programType=&language=
// Backend `state` exact match karta hai, aur national programs ka state "NA" hai —
// isliye state server ko nahi bhejte: saare programs laakar yahan national +
// user ke state wale rakhte hain (legacy getProgram yahi deta tha).
// Legacy flags nationalProgram / stateProgram / districtProgram ("Yes"/"No") bhi
// derive karte hain, Compliance ProgramsTab inhe dikhata hai.
export const getProgram = async (state, language, programType = "") => {
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.PROGRAMS,
    {
      programType,
      language: LANGUAGE_MAP[language] || language || undefined,
    },
    null,
  );
  const wanted = String(state || "").trim().toLowerCase();
  return asList(data)
    .filter(
      (p) =>
        !wanted ||
        isUnset(p.state) ||
        String(p.state).trim().toLowerCase() === wanted,
    )
    .map((p) => ({
      ...p,
      nationalProgram: yesNo(isUnset(p.state) && isUnset(p.district)),
      stateProgram: yesNo(!isUnset(p.state) && isUnset(p.district)),
      districtProgram: yesNo(!isUnset(p.district)),
    }));
};

// ─── Get Program Eligibility ──────────────────────────────────────────────────
// GET /k2uApi/compliance/programs/{programId}/eligibility/
// Row: { eligibilityId, programId, criteriaName, criteriaValue, criteriaStatus }
export const getProgramEligibility = async (programId) => {
  if (!programId) return [];
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.PROGRAM_ELIGIBILITY(programId),
    {},
    null,
  );
  return asList(data);
};

// ─── Get Program Document (templates) ─────────────────────────────────────────
// GET /k2uApi/compliance/programs/{programId}/documents/
// Row: { documentId, programId, programName, documentName, documentType,
//        documentStatus, documentCriteria, documentDetails, frequency,
//        dueOffsetDays, isRecurring, isRequired }
export const getProgramDocument = async (programId) => {
  if (!programId) return [];
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.PROGRAM_DOCUMENTS(programId),
    {},
    null,
  );
  return asList(data);
};

// ═══════════════════════════════════════════════════════════════════
// ─── USER PROGRAM DOCUMENTS ───────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════

// ─── Create User Program Document ─────────────────────────────────────────────
// POST /k2uApi/compliance/user-documents/
// Required: profileId, programId, programName, documentName, documentType, dueDate.
// Legacy `unitCode` ab `unitId` hai (backend text field, max 50).
export const createUserProgramDocument = async (documentData) => {
  try {
    const body = compact({
      profileId: documentData.profileId,
      programId: documentData.programId,
      programName: documentData.programName,
      documentId: documentData.documentId,
      documentName: documentData.documentName,
      documentType: documentData.documentType,
      documentStatus: documentData.documentStatus || "NEW",
      documentCriteria: documentData.documentCriteria,
      documentDetails: documentData.documentDetails,
      dueDate: documentData.dueDate,
      ownerType: documentData.ownerType,
      ownerId: documentData.ownerId,
      assignedToProfileId: documentData.assignedToProfileId,
      approverProfileId: documentData.approverProfileId,
      periodLabel: documentData.periodLabel,
      frequency: documentData.frequency,
      groupId: documentData.groupId,
      unitId:
        documentData.unitId != null ? String(documentData.unitId) : undefined,
      notes: documentData.notes,
    });
    const { data } = await apiClient.post(
      COMPLIANCE_ENDPOINTS.USER_DOCUMENTS,
      body,
    );
    if (data?.success) {
      return {
        success: true,
        message: data.message,
        data: withDocumentId(data.data),
      };
    }
    return {
      success: false,
      error: data?.message || "Failed to create document",
    };
  } catch (error) {
    return {
      success: false,
      error: toErrorMessage(error, "Something went wrong"),
    };
  }
};

// ─── Update User Program Document ─────────────────────────────────────────────
// PATCH /k2uApi/compliance/user-documents/{userProgramDocumentId}/
// Backend sirf ye fields update karta hai: documentStatus, dueDate,
// assignedToProfileId, approverProfileId, periodLabel, notes.
// `id` (legacy) ya `userProgramDocumentId` dono chalega.
export const updateUserProgramDocument = async (documentData) => {
  const id = documentData?.userProgramDocumentId ?? documentData?.id;
  if (!id) return { success: false, error: "Document id missing" };
  try {
    const body = compact({
      documentStatus: documentData.documentStatus,
      dueDate: documentData.dueDate,
      assignedToProfileId: documentData.assignedToProfileId,
      approverProfileId: documentData.approverProfileId,
      periodLabel: documentData.periodLabel,
    });
    // notes "" bhi valid update hai (clear karna).
    if (documentData.notes !== undefined) body.notes = documentData.notes;

    const { data } = await apiClient.patch(
      COMPLIANCE_ENDPOINTS.USER_DOCUMENT_DETAIL(id),
      body,
    );
    if (data?.success) {
      return {
        success: true,
        message: data.message,
        data: withDocumentId(data.data),
      };
    }
    return {
      success: false,
      error: data?.message || "Failed to update document",
    };
  } catch (error) {
    return {
      success: false,
      error: toErrorMessage(error, "Something went wrong"),
    };
  }
};

// ─── Get User Program Document (list) ─────────────────────────────────────────
// GET /k2uApi/compliance/user-documents/?profileId=&groupId=&unitId=
// profileId required. Legacy `unitCode` ki jagah ab `unitId`. Backend paginated
// hai (max 100), legacy jaisa ek baar me 100 tak laate hain.
// Row me legacy `id` alias bhi hai (= userProgramDocumentId).
export const getUserProgramDocument = async (profileId, groupId, unitId) => {
  if (!profileId) return [];
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.USER_DOCUMENTS,
    { profileId, groupId, unitId, pageSize: COMPLIANCE_MAX_PAGE_SIZE },
    null,
  );
  return asList(data).map(withDocumentId);
};

// ═══════════════════════════════════════════════════════════════════
// ─── DOCUMENT FILES ───────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════

// ─── Upload Program Document File ─────────────────────────────────────────────
// POST /k2uApi/compliance/user-documents/{userProgramDocumentId}/files/
// Pehle file media API se S3 par upload karein, phir uska URL yahan bhejein
// (yeh sirf file record save karta hai). uploadedBy ab backend document se leta hai.
export const uploadProgramDocumentFile = async (fileData) => {
  const id = fileData?.userProgramDocumentId;
  if (!id) return { success: false, error: "Document id missing" };
  try {
    const { data } = await apiClient.post(
      COMPLIANCE_ENDPOINTS.USER_DOCUMENT_FILES(id),
      compact({
        fileName: fileData.fileName,
        fileUrl: fileData.fileUrl,
        mimeType: fileData.mimeType,
        sizeKb: fileData.sizeKb,
      }),
    );
    if (data?.success) {
      const file = data.data || {};
      return {
        success: true,
        fileId: file.fileId,
        fileName: file.fileName,
        fileUrl: file.fileUrl,
        version: file.version,
        data: file,
      };
    }
    return { success: false, error: data?.message || "Upload failed" };
  } catch (error) {
    return {
      success: false,
      error: toErrorMessage(error, "Something went wrong"),
    };
  }
};

// ─── List Program Document Files ──────────────────────────────────────────────
// GET /k2uApi/compliance/user-documents/{userProgramDocumentId}/files/
// Active files, newest version first.
export const listProgramDocumentFiles = async (userProgramDocumentId) => {
  if (!userProgramDocumentId) return [];
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.USER_DOCUMENT_FILES(userProgramDocumentId),
    {},
    null,
  );
  return asList(data);
};

// ─── Delete Program Document File ─────────────────────────────────────────────
// DELETE /k2uApi/compliance/files/{fileId}/   (soft delete)
// Return: true agar file sach me delete hui.
export const deleteProgramDocumentFile = async (fileId) => {
  if (!fileId) return false;
  try {
    const { data } = await apiClient.delete(
      COMPLIANCE_ENDPOINTS.FILE_DETAIL(fileId),
    );
    return Boolean(data?.success && data?.data?.deleted);
  } catch {
    return false;
  }
};

// ═══════════════════════════════════════════════════════════════════
// ─── DASHBOARD ────────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════

// ─── Get Calendar Tasks ───────────────────────────────────────────────────────
// GET /k2uApi/compliance/dashboard/calendar/?profileId=&groupId=&unitId=&programType=&fromDate=&toDate=
// Kam se kam ek: profileId / groupId / unitId. Legacy `unitCode` ab `unitId`.
// fromDate / toDate: YYYY-MM-DD. Row me legacy `id` alias bhi hai.
export const getCalendarTasks = async (
  profileId,
  groupId,
  unitId,
  programType = "",
  fromDate = "",
  toDate = "",
) => {
  if (!profileId && !groupId && !unitId) return [];
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.DASHBOARD_CALENDAR,
    { profileId, groupId, unitId, programType, fromDate, toDate },
    null,
  );
  return asList(data).map(withDocumentId);
};

// ─── Get Dashboard Summary ────────────────────────────────────────────────────
// GET /k2uApi/compliance/dashboard/summary/?profileId=&groupId=&unitId=
// Return: { healthScore, closedCount, overdueCount, dueIn7dCount, totalCount } | null
export const getDashboardSummary = async (profileId, groupId, unitId) => {
  if (!profileId && !groupId && !unitId) return null;
  const data = await safeGet(
    COMPLIANCE_ENDPOINTS.DASHBOARD_SUMMARY,
    { profileId, groupId, unitId },
    null,
  );
  return data?.data || null;
};

// ═══════════════════════════════════════════════════════════════════
// ─── FPO DIRECTORY ────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════
// Naya endpoint paginated hai (max 100/page) aur table me ~49k FPO hain, isliye
// "sab ek saath" (purana getFPODirectory({})) ab nahi hota:
//   • getFPODirectory(params)  → filtered search, max `maxResults` rows
//   • getFPODirectoryPage()    → ek page + total (paged UI ke liye)
//   • getFPODirectoryFacets()  → total + state/category/status/source counts
//   • getRandomFPOs(n)         → landing par dikhane ke liye random sample

// Naye row ko legacy UI shape me laata hai (name, status, yearFounded, ...).
const mapFpo = (f) => ({
  fpoId: f.fpoId,
  cin: f.cin,
  name: f.companyName,
  state: f.state || "",
  district: f.district || "",
  block: f.block || "",
  status: f.companyStatus || "Unknown",
  category: f.category || "",
  companyCategory: f.companyCategory || "",
  crops: f.crops || "",
  industry: f.industry || "",
  authorizedCapital: parseFloat(f.authorizedCapital) || 0,
  paidupCapital: parseFloat(f.paidupCapital) || 0,
  registrationDate: f.registrationDate || "",
  yearFounded: f.registrationDate
    ? new Date(f.registrationDate).getFullYear()
    : null,
  roc: f.roc || "",
  address: f.address || "",
  pinCode: f.pinCode || "",
  source: f.source || "",
  phone: f.phone || "",
  contact: f.contact || "",
  cbbo: f.cbbo || "",
  // Naya backend abhi yeh nahi deta (legacy computed fields) — UI defaults.
  members: f.members || 0,
  eligibleSchemesCount: f.eligibleSchemesCount || 0,
  eligibleSchemes: f.eligibleSchemes || "",
  complianceEventsCount: f.complianceEventsCount || 0,
  nextCompliance: f.nextCompliance || "",
  nextComplianceType: f.nextComplianceType || "",
});

const fpoFilters = ({
  cin = "",
  companyName = "",
  state = "",
  category = "",
  companyStatus = "",
} = {}) =>
  compact({
    cin: cin.trim(),
    companyName: companyName.trim(),
    state,
    category,
    companyStatus,
  });

// ─── Get FPO Directory Page ───────────────────────────────────────────────────
// GET /k2uApi/compliance/fpo-directory/?...&page=&pageSize=
// Return: { items, total, page, pageSize }. Error par throw (ApiFailure).
export const getFPODirectoryPage = async (
  filters = {},
  { page = 1, pageSize = 20 } = {},
) => {
  const params = fpoFilters(filters);
  // Backend 3 se chhote companyName par 400 deta hai.
  if (params.companyName && params.companyName.length < 3) {
    return { items: [], total: 0, page, pageSize };
  }
  const { data } = await apiClient.get(COMPLIANCE_ENDPOINTS.FPO_DIRECTORY, {
    params: {
      ...params,
      page,
      pageSize: Math.min(pageSize, COMPLIANCE_MAX_PAGE_SIZE),
    },
  });
  const response = assertSuccessfulEnvelope(data, "getFPODirectory");
  return {
    items: asList(response).map(mapFpo),
    total: response.meta?.total ?? 0,
    page: response.meta?.page ?? page,
    pageSize: response.meta?.pageSize ?? pageSize,
  };
};

// ─── Get FPO Directory (search) ───────────────────────────────────────────────
// Filtered results ko pages me laakar ek array deta hai (max `maxResults`).
// In-flight dedup: same params concurrently → ek hi request.
const _fpoInflight = new Map();

export const getFPODirectory = async (
  filters = {},
  { maxResults = 500 } = {},
) => {
  const params = fpoFilters(filters);
  const key = JSON.stringify({ ...params, maxResults });
  if (_fpoInflight.has(key)) return _fpoInflight.get(key);

  const promise = (async () => {
    const pageSize = COMPLIANCE_MAX_PAGE_SIZE;
    const first = await getFPODirectoryPage(params, { page: 1, pageSize });
    const pageCount = Math.min(
      Math.ceil(first.total / pageSize),
      Math.ceil(maxResults / pageSize),
    );
    if (pageCount <= 1) return first.items.slice(0, maxResults);

    const rest = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, i) =>
        getFPODirectoryPage(params, { page: i + 2, pageSize }),
      ),
    );
    return [first, ...rest]
      .flatMap((p) => p.items)
      .slice(0, maxResults);
  })();

  _fpoInflight.set(key, promise);
  try {
    return await promise;
  } finally {
    _fpoInflight.delete(key);
  }
};

// ─── Get FPO Directory Facets ─────────────────────────────────────────────────
// GET /k2uApi/compliance/fpo-directory/facets/
// Return: { total, states: [{ state, count }], categories: [{ type, count }],
//           statuses: [string], sources: [string], partial }
// Agar facets endpoint server par abhi deploy nahi hua, to total meta se aur
// lists pehle 500 rows se banate hain (partial: true → counts approx hain).
const toCounts = (rows = [], key) =>
  rows.map((r) => ({ [key]: r.value, count: r.count }));

const countBy = (rows, field, key) =>
  Object.entries(
    rows.reduce((acc, r) => {
      if (r[field]) acc[r[field]] = (acc[r[field]] || 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([value, count]) => ({ [key]: value, count }));

let _facetsPromise = null;

export const getFPODirectoryFacets = () => {
  if (_facetsPromise) return _facetsPromise;
  _facetsPromise = (async () => {
    try {
      const { data } = await apiClient.get(
        COMPLIANCE_ENDPOINTS.FPO_DIRECTORY_FACETS,
      );
      const f = assertSuccessfulEnvelope(data, "getFPODirectoryFacets").data;
      return {
        total: f.total || 0,
        states: toCounts(f.states, "state"),
        categories: toCounts(f.categories, "type"),
        statuses: (f.companyStatuses || []).map((r) => r.value).sort(),
        sources: (f.sources || []).map((r) => r.value).sort(),
        partial: false,
      };
    } catch {
      const [head, sample] = await Promise.all([
        getFPODirectoryPage({}, { page: 1, pageSize: 1 }),
        getFPODirectory({}, { maxResults: 500 }),
      ]);
      return {
        total: head.total,
        states: countBy(sample, "state", "state"),
        categories: countBy(sample, "category", "type"),
        statuses: [...new Set(sample.map((r) => r.status))].sort(),
        sources: [...new Set(sample.map((r) => r.source).filter(Boolean))].sort(),
        partial: true,
      };
    }
  })();
  // Failure par cache na rakhein, agli baar dobara try ho.
  _facetsPromise.catch(() => {
    _facetsPromise = null;
  });
  return _facetsPromise;
};

// ─── Get Random FPOs ──────────────────────────────────────────────────────────
// Landing par "random 10" dikhane ke liye: total me se ek random page.
export const getRandomFPOs = async (count = 10, total) => {
  const known =
    total ?? (await getFPODirectoryPage({}, { page: 1, pageSize: 1 })).total;
  if (!known) return [];
  const pages = Math.max(1, Math.floor(known / count));
  const page = 1 + Math.floor(Math.random() * pages);
  const { items } = await getFPODirectoryPage({}, { page, pageSize: count });
  return items;
};
