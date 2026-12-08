import { useEffect, useState } from "react";
import {
  Users,
  MapPin,
  Star,
  ShieldCheck,
  Handshake,
  Check,
  X,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import requestService from "../services/requestService";
import { resolveMediaUrl } from "../utils/media";
import NewUserBadge from "../components/common/NewUserBadge";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    try {
      setLoading(true);
      setError("");

      const data = await requestService.getReceivedRequests();
      setRequests(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load connection requests."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAccept(requestId) {
    try {
      setProcessingId(requestId);
      setError("");

      await requestService.acceptRequest(requestId);

      setRequests((previous) =>
        previous.filter(
          (request) => request.requestId !== requestId
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to accept request."
      );
    } finally {
      setProcessingId(null);
    }
  }

  async function handleReject(requestId) {
    try {
      setProcessingId(requestId);
      setError("");

      await requestService.rejectRequest(requestId);

      setRequests((previous) =>
        previous.filter(
          (request) => request.requestId !== requestId
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject request."
      );
    } finally {
      setProcessingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf1ff]">
          <Users
            size={26}
            className="animate-pulse text-[#2563eb]"
          />
        </div>
        <p className="text-sm font-medium text-[#71809a]">
          Loading connection requests...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Page heading */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#c5d8ff] bg-gradient-to-br from-[#e4edff] via-[#d5e4ff] to-[#bcd3ff] p-6 shadow-sm shadow-blue-100/60 sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-[#8eb4ff]/40 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#dce7ff] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#4268b5] shadow-sm">
              <Sparkles size={14} />
              Grow your community
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#172747] sm:text-4xl">
              Connection requests
              <span className="text-[#2563eb]">.</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#71809a] sm:text-base sm:leading-7">
              Meet people who want to connect with you. Get to know
              them and decide which connections feel right.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-white bg-white/85 px-4 py-3 shadow-sm sm:self-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf1ff] text-[#2563eb]">
              <Handshake size={22} />
            </div>
            <div>
              <p className="text-2xl font-bold leading-7 text-[#172747]">
                {requests.length}
              </p>
              <p className="text-xs font-medium text-[#8290a6]">
                Pending {requests.length === 1 ? "request" : "requests"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-red-200 bg-white px-3 py-2 font-semibold transition hover:bg-red-100 disabled:opacity-50 sm:self-center"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      )}

      {/* Request list */}
      <section>
        <div className="mb-5">
          <h2 className="font-display text-xl font-bold text-[#172747] sm:text-2xl">
            People interested in connecting
          </h2>
          <p className="mt-1 text-sm text-[#8290a6]">
            Review each profile and choose to accept or reject.
          </p>
        </div>

        {requests.length === 0 ? (
          <div className="rounded-[28px] border border-[#e5ebf6] bg-white px-5 py-12 text-center shadow-[0_8px_32px_rgba(25,50,100,0.04)] sm:px-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#eaf1ff] text-[#2563eb]">
              <Users size={34} strokeWidth={1.7} />
            </div>

            <h2 className="mt-6 font-display text-2xl font-bold text-[#172747]">
              You’re all caught up!
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#8290a6]">
              You don’t have any pending connection requests right now.
              When someone wants to connect with you, their request will
              appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => {
              const isProcessing =
                processingId === request.requestId;

              return (
                <article
                  key={request.requestId}
                  className="group rounded-[24px] border border-[#e5ebf6] bg-white p-5 shadow-[0_5px_24px_rgba(25,50,100,0.035)] transition-all duration-200 hover:border-[#d2e0fa] hover:shadow-[0_12px_32px_rgba(25,50,100,0.07)] sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                    {/* Profile image */}
                    <div className="relative mx-auto h-20 w-20 shrink-0 sm:mx-0 sm:h-24 sm:w-24">
                      <div className="h-full w-full overflow-hidden rounded-[24px] border border-[#e5ebf6] bg-[#eaf1ff]">
                        {request.profileImageUrl ? (
                          <img
                            src={resolveMediaUrl(request.profileImageUrl)}
                            alt={request.fullName || "User profile"}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#5275b7]">
                            <Users size={34} strokeWidth={1.5} />
                          </div>
                        )}
                      </div>
                      <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border-2 border-white bg-[#eaf1ff] text-[#2563eb]">
                        <Handshake size={15} />
                      </span>
                    </div>

                    {/* Profile details */}
                    <div className="min-w-0 flex-1 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                        <h3 className="font-display text-xl font-bold text-[#172747]">
                          {request.fullName || "Community member"}
                          {request.age ? `, ${request.age}` : ""}
                        </h3>
                        {request.isNewUser === true && <NewUserBadge />}
                      </div>

                      <p className="mt-1.5 flex items-center justify-center gap-1.5 text-sm text-[#8290a6] sm:justify-start">
                        <MapPin size={15} className="shrink-0" />
                        {request.city || "Location unavailable"}
                      </p>

                      {request.bio && (
                        <p className="mt-3 text-sm leading-6 text-[#66738b]">
                          {request.bio}
                        </p>
                      )}

                      {/* Interests */}
                      {request.interests?.length > 0 && (
                        <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                          {request.interests.slice(0, 5).map(
                            (interest) => (
                              <span
                                key={interest}
                                className="rounded-full border border-[#e1eaff] bg-[#f3f7ff] px-3 py-1.5 text-xs font-medium text-[#45639c]"
                              >
                                {interest}
                              </span>
                            )
                          )}
                        </div>
                      )}

                      {/* Trust and rating */}
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#f0f7ff] px-2.5 py-1.5 text-xs font-semibold text-[#4268b5]">
                          <ShieldCheck size={14} />
                          Trust: {Math.round(request.trustScore || 0)}%
                        </span>

                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#fff9e8] px-2.5 py-1.5 text-xs font-semibold text-[#987124]">
                          <Star size={14} className="fill-[#f4c85b]" />
                          {Number(request.averageRating || 0).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 gap-3 sm:flex-col lg:flex-row">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => handleReject(request.requestId)}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[#e1e7f0] bg-white px-4 py-2.5 text-sm font-semibold text-[#66738b] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        <X size={16} />
                        Reject
                      </button>

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => handleAccept(request.requestId)}
                        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-200/60 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                      >
                        {isProcessing ? (
                          <>
                            <RefreshCw size={16} className="animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Check size={16} />
                            Accept
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}