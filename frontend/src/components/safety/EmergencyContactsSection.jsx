import { useCallback, useEffect, useState } from "react";
import { ShieldAlert, CheckCircle2, Phone, Mail, UserPlus, Trash2 } from "lucide-react";
import safetyService from "../../services/safetyService";

const EMPTY_FORM = {
  contactName: "",
  relationship: "",
  phoneNumber: "",
  contactEmail: "",
  secondaryContactName: "",
  secondaryRelationship: "",
  secondaryPhoneNumber: "",
  secondaryEmail: "",
};

export default function EmergencyContactsSection({ onSaved, compact = false }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [hasExisting, setHasExisting] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEmergencyContact = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await safetyService.getEmergencyContact();
      if (data?.hasEmergencyContact) {
        setHasExisting(true);
        setUpdatedAt(data.updatedAt || null);
        setForm({
          contactName: data.contactName || "",
          relationship: data.relationship || "",
          phoneNumber: data.phoneNumber || "",
          contactEmail: data.contactEmail || "",
          secondaryContactName: data.secondaryContactName || "",
          secondaryRelationship: data.secondaryRelationship || "",
          secondaryPhoneNumber: data.secondaryPhoneNumber || "",
          secondaryEmail: data.secondaryEmail || "",
        });
      } else {
        setHasExisting(false);
        setUpdatedAt(null);
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load emergency contact information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmergencyContact();
  }, [loadEmergencyContact]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  }

  async function handleSave(e) {
    e.preventDefault();
    if (saving || deleting) return;

    if (!form.contactName.trim()) {
      setError("Primary emergency contact name is required.");
      return;
    }
    if (!form.relationship.trim()) {
      setError("Relationship is required.");
      return;
    }
    const normalizedPrimaryPhone = form.phoneNumber.trim().replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(normalizedPrimaryPhone)) {
      setError("Please enter a valid primary emergency phone number with country code, for example +919876543210.");
      return;
    }
    const normalizedSecondaryPhone = form.secondaryPhoneNumber.trim().replace(/[\s()-]/g, "");
    if (form.secondaryPhoneNumber.trim() && !/^\+[1-9]\d{7,14}$/.test(normalizedSecondaryPhone)) {
      setError("Secondary phone number must include country code, for example +919876543210.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");
      const saved = await safetyService.saveEmergencyContact(form);
      setHasExisting(true);
      setUpdatedAt(saved?.updatedAt || null);
      setSuccess("Emergency contact information saved.");
      onSaved?.(saved);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save emergency contact."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (saving || deleting) return;
    try {
      setDeleting(true);
      setError("");
      setSuccess("");
      await safetyService.deleteEmergencyContact();
      setConfirmDelete(false);
      await loadEmergencyContact();
      setSuccess("Emergency contact deleted.");
    } catch (err) {
      setConfirmDelete(false);
      setError(
        err.response?.data?.message || "Unable to delete emergency contact."
      );
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#dbe6fb] bg-[#f8faff] p-5 text-sm text-slate-500">
        Loading emergency contact information...
      </div>
    );
  }

  return (
    <div className={compact ? "space-y-4" : "space-y-5"}>
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-5 text-amber-900">
        <ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber-700" />
        <div>
          <p className="font-bold">Required before your first meetup</p>
          <p className="mt-0.5">
            Your emergency contact is private and used only when you trigger an SOS alert. Add a phone number with country code (for example, +91...) to enable SMS alerts when the server's SMS provider is configured. Email is an optional additional notification channel.
          </p>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} />
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Contact Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="contactName"
            value={form.contactName}
            onChange={handleChange}
            placeholder="e.g. Priya Sharma"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Relationship <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="relationship"
            value={form.relationship}
            onChange={handleChange}
            placeholder="e.g. Sister, Parent, Close Friend"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Phone size={13} /> Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={handleChange}
            placeholder="+91 98765 43210"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Mail size={13} /> Alert Email (recommended)
          </label>
          <input
            type="email"
            name="contactEmail"
            value={form.contactEmail}
            onChange={handleChange}
            placeholder="contact@example.com"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Optional additional contact */}
      <div className="rounded-2xl border border-[#e8effc] bg-[#f8faff] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <UserPlus size={14} /> Optional Additional Contact
          </p>
          {(form.secondaryContactName ||
            form.secondaryRelationship ||
            form.secondaryPhoneNumber ||
            form.secondaryEmail) && (
            <button
              type="button"
              onClick={() => {
                setForm((prev) => ({
                  ...prev,
                  secondaryContactName: "",
                  secondaryRelationship: "",
                  secondaryPhoneNumber: "",
                  secondaryEmail: "",
                }));
                setError("");
                setSuccess("");
              }}
              className="text-xs font-semibold text-slate-500 underline underline-offset-2 hover:text-red-600"
            >
              Clear secondary contact
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            name="secondaryContactName"
            value={form.secondaryContactName}
            onChange={handleChange}
            placeholder="Additional contact name"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2563eb]"
          />
          <input
            type="text"
            name="secondaryRelationship"
            value={form.secondaryRelationship}
            onChange={handleChange}
            placeholder="Relationship"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2563eb]"
          />
          <input
            type="tel"
            name="secondaryPhoneNumber"
            value={form.secondaryPhoneNumber}
            onChange={handleChange}
            placeholder="Phone number"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2563eb]"
          />
          <input
            type="email"
            name="secondaryEmail"
            value={form.secondaryEmail}
            onChange={handleChange}
            placeholder="Email (optional)"
            className="w-full rounded-xl border border-[#dbe6fb] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2563eb]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || deleting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-60"
          >
            {saving
              ? "Saving..."
              : hasExisting
                ? "Update Emergency Contacts"
                : "Save Emergency Contacts"}
          </button>

          {hasExisting && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
                setConfirmDelete(true);
              }}
              disabled={saving || deleting}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              <Trash2 size={15} />
              {deleting ? "Deleting..." : "Delete Contact"}
            </button>
          )}
        </div>

        {hasExisting && updatedAt && (
          <span className="text-xs text-slate-400">
            Last updated {new Date(updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !deleting) {
              setConfirmDelete(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delete emergency contact"
            className="w-full max-w-md rounded-3xl border border-red-200 bg-white p-6 shadow-2xl"
          >
            <h3 className="text-lg font-extrabold text-slate-900">
              Delete emergency contact?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This removes your saved primary and secondary emergency contact details. You will need to add an emergency contact again before proposing or accepting a meetup.
            </p>
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
