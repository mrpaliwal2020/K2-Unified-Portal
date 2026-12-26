import apiClient from "../../client/apiClient";
import { toApiFailure } from "../../../../core/http/ApiFailure";
import { EVENTS_ENDPOINTS } from "./events.endpoints";

// Backend errors kabhi flat ({ fullName: [...] }) aur kabhi nested
// ({ formData: { commodity: [...] } }) aa sakte hain — dono ko
// { fullName: "...", commodity: "..." } me badal do.
const flattenErrors = (errors, out = {}) => {
  if (!errors || typeof errors !== "object" || Array.isArray(errors)) {
    return out;
  }
  Object.entries(errors).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      out[key] = value.join(" ");
    } else if (value && typeof value === "object") {
      flattenErrors(value, out);
    } else if (value != null) {
      out[key] = String(value);
    }
  });
  return out;
};

// ─── Create Swadeshi Mela Registration ────────────────────────────────────────
// POST /k2uApi/references/swadeshi-mela/registrations/
// Body: { registrationType, fullName, mobileNumber, formData: {...} }
// 201 → { success: true, data: { registrationId } }
// 400 → { success: false, code: "VALIDATION_ERROR", errors: {...} }
export const createSwadeshiMelaRegistration = async (
  { registrationType, fullName, mobileNumber, formData },
  { timeout = 20000 } = {},
) => {
  try {
    const { data } = await apiClient.post(
      EVENTS_ENDPOINTS.SWADESHI_MELA_REGISTRATIONS,
      { registrationType, fullName, mobileNumber, formData },
      { timeout },
    );
    if (data?.success) {
      return {
        success: true,
        message: data.message,
        registrationId: data.data?.registrationId,
      };
    }
    return {
      success: false,
      error: data?.message || "Registration could not be saved.",
      fieldErrors: flattenErrors(data?.errors),
    };
  } catch (error) {
    const failure = toApiFailure(error);
    const rawErrors = failure.cause?.response?.data?.errors;
    return {
      success: false,
      error: failure.message,
      kind: failure.kind,
      fieldErrors: rawErrors ? flattenErrors(rawErrors) : failure.fieldErrors,
    };
  }
};

const toFailure = (error, fallback) => {
  const failure = toApiFailure(error);
  const rawErrors = failure.cause?.response?.data?.errors;
  return {
    success: false,
    error: failure.message || fallback,
    kind: failure.kind,
    fieldErrors: rawErrors ? flattenErrors(rawErrors) : failure.fieldErrors,
  };
};

// ─── List Swadeshi Mela Registrations (Mela dashboard) ────────────────────────
// GET /k2uApi/references/swadeshi-mela/registrations/?registrationType=&limit=&offset=
// 200 → { success, data: [...], meta: { total, offset, limit } }
export const listSwadeshiMelaRegistrations = async ({
  registrationType,
  limit = 20,
  offset = 0,
} = {}) => {
  try {
    const params = { limit, offset };
    if (registrationType) params.registrationType = registrationType;
    const { data } = await apiClient.get(
      EVENTS_ENDPOINTS.SWADESHI_MELA_REGISTRATIONS,
      { params },
    );
    if (data?.success === false) {
      return { success: false, error: data.message || "Could not load." };
    }
    const rows = Array.isArray(data?.data) ? data.data : [];
    return {
      success: true,
      rows,
      total: Number(data?.meta?.total ?? rows.length),
    };
  } catch (error) {
    return toFailure(error, "Could not load registrations.");
  }
};

// ─── Update Swadeshi Mela Registration ────────────────────────────────────────
// PATCH /k2uApi/references/swadeshi-mela/registrations/<id>/
// Body: jo badalna ho — { fullName, mobileNumber, formData }
export const updateSwadeshiMelaRegistration = async (id, changes) => {
  try {
    const { data } = await apiClient.patch(
      EVENTS_ENDPOINTS.SWADESHI_MELA_REGISTRATION(id),
      changes,
    );
    if (data?.success === false) {
      return {
        success: false,
        error: data.message || "Could not update.",
        fieldErrors: flattenErrors(data.errors),
      };
    }
    return { success: true, message: data?.message, data: data?.data };
  } catch (error) {
    return toFailure(error, "Could not update the registration.");
  }
};

// ─── Delete Swadeshi Mela Registration ────────────────────────────────────────
// DELETE /k2uApi/references/swadeshi-mela/registrations/<id>/
export const deleteSwadeshiMelaRegistration = async (id) => {
  try {
    const { data } = await apiClient.delete(
      EVENTS_ENDPOINTS.SWADESHI_MELA_REGISTRATION(id),
    );
    if (data?.success === false) {
      return { success: false, error: data.message || "Could not delete." };
    }
    return { success: true, message: data?.message };
  } catch (error) {
    return toFailure(error, "Could not delete the registration.");
  }
};
