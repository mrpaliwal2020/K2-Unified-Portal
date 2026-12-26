// ─── Events ───────────────────────────────────────────────────────────────────
export const EVENTS_ENDPOINTS = {
  // POST — naya registration (public). GET — list (?registrationType=&limit=&offset=)
  SWADESHI_MELA_REGISTRATIONS: `/k2uApi/references/swadeshi-mela/registrations/`,
  // PATCH / DELETE — ek registration
  SWADESHI_MELA_REGISTRATION: (id) =>
    `/k2uApi/references/swadeshi-mela/registrations/${id}/`,
};

// Backend ke registrationType choices.
export const SWADESHI_MELA_TYPES = ["sell", "buy", "source", "partner", "k2"];
