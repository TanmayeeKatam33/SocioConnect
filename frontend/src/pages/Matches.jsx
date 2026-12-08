import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  Users,
  ArrowRight,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import matchService from "../services/matchService";
import MatchCard from "../components/matches/MatchCard";

export default function Matches() {
  const navigate = useNavigate();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadMatches();
  }, []);

  async function loadMatches() {
    try {
      setLoading(true);
      setError("");

      const data = await matchService.getMatches();
      setMatches(data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your matches."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleMessage(match) {
    navigate(`/chats/${match.userId}`, {
      state: {
        companion: match,
      },
    });
  }

  function handleProfile(match) {
    navigate(`/profile/${match.userId}`);
  }

  function handleReview(match) {
    navigate(`/reviews?userId=${match.userId}`);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eaf1ff]">
          <Heart
            size={26}
            className="animate-pulse text-[#2563eb]"
          />
        </div>
        <p className="text-sm font-medium text-[#71809a]">
          Finding your connections...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* Page heading */}
      <section className="relative overflow-hidden rounded-[28px] border border-[#c5d8ff] bg-gradient-to-br from-[#e4edff] via-[#d5e4ff] to-[#bcd3ff] p-6 shadow-sm shadow-blue-100/60 sm:p-9 lg:p-10">
        <div className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-[#8eb4ff]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 right-1/3 h-36 w-36 rounded-full bg-[#fff0b8]/40 blur-3xl" />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#dce7ff] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#4268b5] shadow-sm">
              <Sparkles size={14} />
              Your community
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#172747] sm:text-4xl lg:text-[42px]">
              Your matches<span className="text-[#2563eb]">.</span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#71809a] sm:text-base sm:leading-7">
              Good connections start with a hello. Find your accepted
              connections and keep building meaningful friendships.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3 self-start rounded-2xl border border-white bg-white/80 px-4 py-3 shadow-sm sm:self-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf1ff] text-[#2563eb]">
              <Users size={21} />
            </div>
            <div>
              <p className="text-2xl font-bold leading-7 text-[#172747]">
                {matches.length}
              </p>
              <p className="text-xs font-medium text-[#8290a6]">
                {matches.length === 1 ? "Connection" : "Connections"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section heading */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#172747] sm:text-2xl">
              People you connected with
            </h2>
            <p className="mt-1 text-sm text-[#8290a6]">
              Your accepted connections, all in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/discover")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dce6fa] bg-white px-4 py-2.5 text-sm font-semibold text-[#34558f] transition hover:border-[#b8ceff] hover:bg-[#f3f7ff] active:scale-[0.98]"
          >
            Discover people
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Error state */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={loadMatches}
              className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-red-200 bg-white px-3 py-2 font-semibold transition hover:bg-red-100 sm:self-center"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* Empty state and match cards */}
        {!error && matches.length === 0 ? (
          <div className="rounded-[28px] border border-[#e5ebf6] bg-white px-5 py-12 text-center shadow-[0_8px_32px_rgba(25,50,100,0.04)] sm:px-10">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[26px] bg-[#eaf1ff] text-[#2563eb]">
              <Heart size={34} strokeWidth={1.7} />
            </div>

            <h2 className="mt-6 font-display text-2xl font-bold text-[#172747]">
              Your story starts here
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#8290a6]">
              You don’t have any matches yet. Explore the community,
              discover people with shared interests, and send a connection
              request. Your accepted connections will show up here.
            </p>

            <button
              type="button"
              onClick={() => navigate("/discover")}
              className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563eb] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] active:translate-y-0"
            >
              Discover companions
              <ArrowRight size={17} />
            </button>
          </div>
        ) : (
          !error && (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {matches.map((match) => (
                <MatchCard
                  key={match.matchId}
                  match={match}
                  onMessage={() => handleMessage(match)}
                  onProfile={() => handleProfile(match)}
                  onReview={() => handleReview(match)}
                />
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}