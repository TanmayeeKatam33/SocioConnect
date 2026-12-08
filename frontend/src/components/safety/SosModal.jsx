import { useState } from "react";
import { AlertTriangle, CheckCircle2, MapPin, RefreshCw, ShieldAlert, X } from "lucide-react";
import safetyService from "../../services/safetyService";

export default function SosModal({ meetup, onClose }) {
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  function requestPosition() {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: null, longitude: null, accuracyMeters: null, locationError: "Geolocation not supported" });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracyMeters: pos.coords.accuracy,
            locationError: null,
          });
        },
        (geoErr) => {
          const msg =
            geoErr.code === 1
              ? "Location permission denied"
              : geoErr.code === 3
                ? "Location request timed out"
                : "GPS/location unavailable";
          resolve({ latitude: null, longitude: null, accuracyMeters: null, locationError: msg });
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    });
  }

  async function handleConfirmSos() {
    if (sending) return;
    setSending(true);
    setError("");

    try {
      const geo = await requestPosition();
      const response = meetup?.id
        ? await safetyService.triggerSos(meetup.id, geo)
        : await safetyService.triggerStandaloneSos(geo);
      setResult(response);
      if (response.deliveryStatus === "FAILED") {
        setError(response.deliveryDetails || "Emergency alert delivery failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to send SOS alert due to a network or server error. Please contact local emergency services directly if you are in danger."
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !sending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="SOS Emergency Alert"
        className="w-full max-w-lg rounded-3xl border border-red-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
              <AlertTriangle size={24} />
            </span>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {meetup?.id ? "Active Meetup SOS" : "Emergency SOS"}
              </h2>
              <p className="text-xs text-slate-500">
                {meetup?.id
                  ? `${meetup.location} · with ${meetup.companion?.fullName || "your companion"}`
                  : "Emergency assistance · available anytime"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            aria-label="Close SOS dialog"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mandatory Disclaimer */}
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">
          <p className="font-bold flex items-center gap-1.5">
            <ShieldAlert size={15} /> Important Safety Disclaimer
          </p>
          <p className="mt-1">
            When live delivery is enabled and SMS credentials are configured, SOS sends an SMS to your registered emergency contact phone number(s), and may also send email if configured. The event and available location are recorded. In mock/test mode, it is recorded without sending real alerts.{" "}
            <strong>It is not a replacement for local emergency services.</strong> If you are in immediate danger, call your local emergency number directly.
          </p>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {result && result.deliveryStatus !== "FAILED" ? (
          (() => {
            const isMock =
              result.testMode ||
              result.deliveryMode === "MOCK" ||
              result.deliveryStatus === "MOCK_RECORDED" ||
              result.deliveryStatus === "TEST_MODE_LOGGED";
            const isPartial = result.deliveryStatus === "PARTIAL";

            const boxClasses = isMock
              ? "border-[#bfd5ff] bg-[#eff6ff]"
              : isPartial
                ? "border-amber-200 bg-amber-50"
                : "border-emerald-200 bg-emerald-50";
            const titleClasses = isMock
              ? "text-[#1d4ed8]"
              : isPartial
                ? "text-amber-800"
                : "text-emerald-800";
            const textClasses = isMock
              ? "text-slate-700"
              : isPartial
                ? "text-amber-900"
                : "text-emerald-900";

            return (
              <div className={`mt-4 space-y-3 rounded-2xl border p-4 text-sm ${boxClasses}`}>
                <div className={`flex flex-wrap items-center gap-2 font-bold ${titleClasses}`}>
                  {isMock ? <ShieldAlert size={18} /> : <CheckCircle2 size={18} />}
                  <span>
                    {result.duplicatePrevented
                      ? isMock
                        ? "Recent Mock SOS Event Already Recorded"
                        : "Recent SOS Alert Already Recorded"
                      : isMock
                        ? "Mock SOS Event Recorded (No Real Alert Sent)"
                        : isPartial
                          ? "Live SOS Partially Sent"
                          : "Live SOS Alert Sent"}
                  </span>
                  {isMock && (
                    <span className="rounded-full border border-[#93c5fd] bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1d4ed8]">
                      MOCK MODE
                    </span>
                  )}
                </div>
                <p className={`text-xs leading-5 ${textClasses}`}>
                  {result.deliveryDetails}
                </p>
                {result.latitude != null && result.longitude != null && (
                  <p className={`flex items-center gap-1.5 text-xs font-semibold ${titleClasses}`}>
                    <MapPin size={14} />
                    Location captured: {result.latitude.toFixed(5)}, {result.longitude.toFixed(5)}
                  </p>
                )}
                <div className="rounded-xl bg-white/80 p-3 text-xs text-slate-700">
                  {result.message}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl bg-slate-800 py-2.5 text-sm font-semibold text-white hover:bg-slate-900"
                >
                  Close
                </button>
              </div>
            );
          })()
        ) : (
          <div className="mt-5 space-y-4">
            <p className="text-sm leading-6 text-slate-600">
              Confirming requests your current GPS location and sends an emergency alert. If GPS is unavailable, SocioConnect uses the saved location from your most recent accepted meetup when available. Real notifications require live delivery mode and configured SMS credentials; otherwise a mock test event is logged.
            </p>

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={onClose}
                disabled={sending}
                className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSos}
                disabled={sending}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-red-700 disabled:opacity-60"
              >
                {sending ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" />
                    Sending SOS...
                  </>
                ) : error ? (
                  "Retry SOS Alert"
                ) : (
                  "Confirm & Send SOS Alert"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
