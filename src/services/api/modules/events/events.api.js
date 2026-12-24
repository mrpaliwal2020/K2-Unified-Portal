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
