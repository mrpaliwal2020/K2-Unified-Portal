import { useCallback, useEffect, useState } from "react";
import {
  Pencil,
  Trash2,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "../components/ui";
import { cn } from "../utils/cn";
import {
  listSwadeshiMelaRegistrations,
  updateSwadeshiMelaRegistration,
  deleteSwadeshiMelaRegistration,
} from "../services/api";

const PAGE_SIZE = 20;

// Swadeshi Mela registrations ka admin panel (sirf mela admin number ko dikhta hai).
// picks / fields / fieldSets / apiKeys SwadeshiMela.jsx se aate hain taaki
// labels aur har type ke fields ek hi jagah define rahein.
const MelaDashboard = ({ t, lang, picks, fields, fieldSets, apiKeys }) => {
  const [type, setType] = useState("");
  const [offset, setOffset] = useState(0);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // registration row
  const [deleting, setDeleting] = useState(null); // registration row
  const [reloadKey, setReloadKey] = useState(0);

  const fieldForKey = Object.fromEntries(
    Object.entries(apiKeys).map(([field, key]) => [key, field]),
  );
  const labelFor = (key) => {
    const field = fieldForKey[key];
    return field ? fields[field][lang === "hi" ? 0 : 1] : key;
  };
  const typeTitle = (id) => {
    const p = picks.find((x) => x.id === id);
    return p ? t(p.title) : id;
  };
  // Is type ke formData keys (name/phone chhod kar).
  const formKeysFor = (id) =>
    (fieldSets[id] || [])
      .filter((f) => f !== "name" && f !== "phone")
      .map((f) => apiKeys[f]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await listSwadeshiMelaRegistrations({
      registrationType: type || undefined,
      limit: PAGE_SIZE,
      offset,
    });
    if (res.success) {
      setRows(res.rows);
      setTotal(res.total);
    } else {
      setError(res.error);
    }
    setLoading(false);
  }, [type, offset]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch
    load();
  }, [load, reloadKey]);

  const changeType = (id) => {
    setType(id);
    setOffset(0);
  };

  const afterDelete = () => {
    setDeleting(null);
    // Page ki aakhri entry delete hui to pichhle page par jao.
    if (rows.length === 1 && offset > 0) {
      setOffset((o) => Math.max(0, o - PAGE_SIZE));
    } else {
      setReloadKey((k) => k + 1);
    }
  };

  const from = total === 0 ? 0 : offset + 1;
  const to = Math.min(offset + rows.length, total);

  return (
    <section className="py-12 px-4 bg-gray-50 min-h-[60vh]">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-green-700 font-semibold uppercase tracking-wide text-sm">
              {t({ hi: "डैशबोर्ड", en: "Dashboard" })}
            </p>
            <h2 className="text-3xl font-semibold font-serif text-gray-900">
              {t({ hi: "मेले के पंजीकरण", en: "Mela registrations" })}
            </h2>
            <p className="text-gray-600 mt-1">
              {t({ hi: "कुल", en: "Total" })}: {total}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-green-600 hover:text-green-700 disabled:opacity-50"
          >
            <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
            {t({ hi: "रीफ़्रेश", en: "Refresh" })}
          </button>
        </div>

        {/* Type filter */}
        <div
          role="group"
          aria-label={t({ hi: "प्रकार से छाँटें", en: "Filter by type" })}
          className="flex flex-wrap gap-2 mb-6"
        >
          {[{ id: "", title: { hi: "सभी", en: "All" } }, ...picks].map((p) => (
            <button
              key={p.id || "all"}
              type="button"
              aria-pressed={type === p.id}
              onClick={() => changeType(p.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium border transition-colors",
                type === p.id
                  ? "bg-green-700 border-green-700 text-white"
                  : "bg-white border-gray-200 text-gray-700 hover:border-green-600",
              )}
            >
              {t(p.title)}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-left text-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">
                  {t({ hi: "प्रकार", en: "Type" })}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {t({ hi: "नाम", en: "Name" })}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {t({ hi: "मोबाइल", en: "Mobile" })}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {t({ hi: "जानकारी", en: "Details" })}
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  {t({ hi: "कार्य", en: "Actions" })}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading && rows.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    {t({ hi: "लोड हो रहा है…", en: "Loading…" })}
                  </td>
                </tr>
              )}
              {!loading && rows.length === 0 && !error && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    {t({
                      hi: "कोई पंजीकरण नहीं मिला।",
                      en: "No registrations found.",
                    })}
                  </td>
                </tr>
              )}
              {rows.map((r) => (
                <tr
                  key={r.registrationId}
                  className={cn("align-top", loading && "opacity-60")}
                >
                  <td className="px-4 py-3 text-gray-500">
                    {r.registrationId}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-800">
                      {typeTitle(r.registrationType)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {r.fullName}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <a
                      href={`tel:+91${r.mobileNumber}`}
                      className="text-green-700 hover:underline"
                    >
                      {r.mobileNumber}
                    </a>
                  </td>
                  <td className="px-4 py-3 text-gray-700">
                    <dl className="space-y-0.5">
                      {Object.entries(r.formData || {}).map(([k, v]) => (
                        <div key={k}>
                          <dt className="inline text-gray-500">
                            {labelFor(k)}:{" "}
                          </dt>
                          <dd className="inline">{String(v)}</dd>
                        </div>
                      ))}
                    </dl>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(r)}
                        aria-label={`${t({ hi: "बदलें", en: "Edit" })} #${r.registrationId}`}
                        title={t({ hi: "बदलें", en: "Edit" })}
                        className="rounded-lg p-2 text-gray-600 hover:bg-green-50 hover:text-green-700"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(r)}
                        aria-label={`${t({ hi: "हटाएँ", en: "Delete" })} #${r.registrationId}`}
                        title={t({ hi: "हटाएँ", en: "Delete" })}
                        className="rounded-lg p-2 text-gray-600 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <span>
            {from}–{to} / {total}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0 || loading}
              onClick={() => setOffset((o) => Math.max(0, o - PAGE_SIZE))}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              {t({ hi: "पिछले", en: "Previous" })}
            </button>
            <button
              type="button"
              disabled={offset + PAGE_SIZE >= total || loading}
              onClick={() => setOffset((o) => o + PAGE_SIZE)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-1.5 disabled:opacity-40"
            >
              {t({ hi: "अगले", en: "Next" })}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {editing && (
        <EditDialog
          row={editing}
          t={t}
          title={typeTitle(editing.registrationType)}
          formKeys={[
            ...new Set([
              ...formKeysFor(editing.registrationType),
              ...Object.keys(editing.formData || {}),
            ]),
          ]}
          labelFor={labelFor}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setReloadKey((k) => k + 1);
          }}
        />
      )}

      {deleting && (
        <DeleteDialog
          row={deleting}
          t={t}
          onClose={() => setDeleting(null)}
          onDeleted={afterDelete}
        />
      )}
    </section>
  );
};

// ─── Modal shell ──────────────────────────────────────────────────────────────
const Modal = ({ title, onClose, children }) => {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <h3 className="text-xl font-semibold text-gray-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const inputClass = (bad) =>
  cn(
    "w-full h-11 rounded-xl border bg-white px-3 text-base text-gray-900 outline-none transition",
    "focus:border-green-600 focus:ring-2 focus:ring-green-100",
    bad ? "border-red-400" : "border-gray-300",
  );

// ─── Edit (PATCH) ─────────────────────────────────────────────────────────────
const EditDialog = ({
  row,
  t,
  title,
  formKeys,
  labelFor,
  onClose,
  onSaved,
}) => {
  const [fullName, setFullName] = useState(row.fullName || "");
  const [mobileNumber, setMobileNumber] = useState(row.mobileNumber || "");
  const [formData, setFormData] = useState(() =>
    Object.fromEntries(
      formKeys.map((k) => [k, String(row.formData?.[k] ?? "")]),
    ),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const save = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!fullName.trim()) {
      errs.fullName = t({ hi: "नाम लिखें", en: "Enter the name" });
    }
    const phone = mobileNumber.replace(/\D/g, "");
    if (!/^[6-9][0-9]{9}$/.test(phone)) {
      errs.mobileNumber = t({
        hi: "10 अंकों का मोबाइल नंबर लिखें",
        en: "Enter a 10-digit mobile number",
      });
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    setError("");
    const res = await updateSwadeshiMelaRegistration(row.registrationId, {
      fullName: fullName.trim(),
      mobileNumber: phone,
      formData: Object.fromEntries(
        Object.entries(formData).map(([k, v]) => [k, v.trim()]),
      ),
    });
    setSaving(false);
    if (res.success) {
      onSaved();
      return;
    }
    setFieldErrors(res.fieldErrors || {});
    setError(res.error);
  };

  return (
    <Modal
      title={`${t({ hi: "बदलें", en: "Edit" })} #${row.registrationId} · ${title}`}
      onClose={onClose}
    >
      <form noValidate onSubmit={save} className="space-y-4">
        {[
          {
            key: "fullName",
            label: t({ hi: "नाम", en: "Name" }),
            value: fullName,
            set: setFullName,
          },
          {
            key: "mobileNumber",
            label: t({ hi: "मोबाइल नंबर", en: "Mobile number" }),
            value: mobileNumber,
            set: setMobileNumber,
          },
          ...formKeys.map((k) => ({
            key: k,
            label: labelFor(k),
            value: formData[k],
            set: (v) => setFormData((d) => ({ ...d, [k]: v })),
          })),
        ].map((f) => (
          <div key={f.key}>
            <label
              htmlFor={`edit-${f.key}`}
              className="block text-sm font-semibold text-gray-800 mb-1"
            >
              {f.label}
            </label>
            <input
              id={`edit-${f.key}`}
              type={f.key === "mobileNumber" ? "tel" : "text"}
              maxLength={120}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              aria-invalid={Boolean(fieldErrors[f.key])}
              className={inputClass(fieldErrors[f.key])}
            />
            {fieldErrors[f.key] && (
              <p className="mt-1 text-sm text-red-600">{fieldErrors[f.key]}</p>
            )}
          </div>
        ))}

        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            {t({ hi: "रद्द करें", en: "Cancel" })}
          </button>
          <Button type="submit" disabled={saving} asMotion={false}>
            {saving
              ? t({ hi: "सेव हो रहा है…", en: "Saving…" })
              : t({ hi: "सेव करें", en: "Save" })}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

// ─── Delete (DELETE) ──────────────────────────────────────────────────────────
const DeleteDialog = ({ row, t, onClose, onDeleted }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const remove = async () => {
    setBusy(true);
    setError("");
    const res = await deleteSwadeshiMelaRegistration(row.registrationId);
    setBusy(false);
    if (res.success) onDeleted();
    else setError(res.error);
  };

  return (
    <Modal
      title={t({ hi: "पंजीकरण हटाएँ?", en: "Delete registration?" })}
      onClose={onClose}
    >
      <p className="text-gray-700">
        #{row.registrationId} · <strong>{row.fullName}</strong> ·{" "}
        {row.mobileNumber}
      </p>
      <p className="mt-2 text-sm text-gray-500">
        {t({
          hi: "यह पंजीकरण हमेशा के लिए हट जाएगा।",
          en: "This registration will be removed permanently.",
        })}
      </p>
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-3 pt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          {t({ hi: "रद्द करें", en: "Cancel" })}
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          <Trash2 className="w-4 h-4" />
          {busy
            ? t({ hi: "हटाया जा रहा है…", en: "Deleting…" })
            : t({ hi: "हटाएँ", en: "Delete" })}
        </button>
      </div>
    </Modal>
  );
};

export default MelaDashboard;
