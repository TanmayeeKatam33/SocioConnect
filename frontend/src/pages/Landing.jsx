import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import publicService from "../services/publicService";
import useAuth from "../hooks/useAuth";
import {
  Mountain,
  Clapperboard,
  Coffee,
  Dumbbell,
  Car,
  Camera,
  Music,
  Bike,
  Plane,
  Star,
  MapPin,
  ShieldCheck,
  Check,
  Send,
  BadgeCheck,
  Lock,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Sample data (preview only, not real users)                         */
/* ------------------------------------------------------------------ */

const ACTIVITIES = [
  {
    id: "hike",
    label: "Hike",
    word: "hike",
    phrase: "a hike",
    icon: Mountain,
    people: [
      {
        name: "Ananya R.",
        initials: "AR",
        color: "#bcd3ff",
        distance: "1.8 km",
        rating: 4.9,
        reviews: 23,
        tags: ["Trekking", "Sunrise"],
        note: "Planning a Sunday sunrise trail. Easy pace, lots of photo stops.",
      },
      {
        name: "Karthik M.",
        initials: "KM",
        color: "#ffe08a",
        distance: "3.2 km",
        rating: 4.7,
        reviews: 14,
        tags: ["Weekend", "Beginner-friendly"],
        note: "Looking for one or two people to explore a new trail this month.",
      },
    ],
  },
  {
    id: "movie",
    label: "Movie",
    word: "watch a movie",
    phrase: "a movie",
    icon: Clapperboard,
    people: [
      {
        name: "Meera S.",
        initials: "MS",
        color: "#ffc7d9",
        distance: "0.9 km",
        rating: 4.8,
        reviews: 31,
        tags: ["Thrillers", "Late show"],
        note: "Want company for the Friday night show. Popcorn is on me.",
      },
      {
        name: "Rohit V.",
        initials: "RV",
        color: "#bfe6d4",
        distance: "2.4 km",
        rating: 4.6,
        reviews: 9,
        tags: ["Indie films", "Weekday"],
        note: "Always catching films alone. Happy to swap recommendations.",
      },
    ],
  },
  {
    id: "cafe",
    label: "Café",
    word: "try a café",
    phrase: "a café visit",
    icon: Coffee,
    people: [
      {
        name: "Sana K.",
        initials: "SK",
        color: "#bcd3ff",
        distance: "1.1 km",
        rating: 5.0,
        reviews: 18,
        tags: ["Coffee", "Books"],
        note: "Café hopping on Saturdays. Bring a book or just good conversation.",
      },
      {
        name: "Arjun P.",
        initials: "AP",
        color: "#ffe08a",
        distance: "2.0 km",
        rating: 4.8,
        reviews: 12,
        tags: ["Brunch", "Photography"],
        note: "Hunting for the best filter coffee and a nice corner to sit in.",
      },
    ],
  },
  {
    id: "gym",
    label: "Workout",
    word: "work out",
    phrase: "a workout",
    icon: Dumbbell,
    people: [
      {
        name: "Divya T.",
        initials: "DT",
        color: "#bfe6d4",
        distance: "0.7 km",
        rating: 4.9,
        reviews: 27,
        tags: ["Strength", "6 AM"],
        note: "Early morning lifter looking for a consistent gym partner.",
      },
      {
        name: "Imran A.",
        initials: "IA",
        color: "#ffc7d9",
        distance: "1.5 km",
        rating: 4.7,
        reviews: 16,
        tags: ["Running", "Yoga"],
        note: "Evening runs and weekend yoga. Motivation works better in pairs.",
      },
    ],
  },
  {
    id: "road",
    label: "Road trip",
    word: "take a road trip",
    phrase: "a road trip",
    icon: Car,
    people: [
      {
        name: "Nisha B.",
        initials: "NB",
        color: "#bcd3ff",
        distance: "2.7 km",
        rating: 4.8,
        reviews: 20,
        tags: ["Day trip", "Playlists"],
        note: "Planning a one-day drive. Splitting fuel and picking the music together.",
      },
      {
        name: "Vikram D.",
        initials: "VD",
        color: "#ffe08a",
        distance: "4.1 km",
        rating: 4.5,
        reviews: 8,
        tags: ["Weekend", "Camping"],
        note: "Need a co-driver and a co-navigator for a weekend getaway.",
      },
    ],
  },
  {
    id: "photo",
    label: "Photography",
    word: "shoot photos",
    phrase: "photography",
    icon: Camera,
    people: [
      {
        name: "Tanvi G.",
        initials: "TG",
        color: "#bcd3ff",
        distance: "1.3 km",
        rating: 4.9,
        reviews: 19,
        tags: ["Street", "Golden hour"],
        note: "Photo walks at golden hour. Beginners welcome, any camera works.",
      },
      {
        name: "Faisal H.",
        initials: "FH",
        color: "#ffe08a",
        distance: "2.9 km",
        rating: 4.7,
        reviews: 11,
        tags: ["Portraits", "Heritage"],
        note: "Looking for a shooting buddy to explore old streets and monuments.",
      },
    ],
  },
  {
    id: "concert",
    label: "Concerts",
    word: "go to concerts",
    phrase: "concerts",
    icon: Music,
    people: [
      {
        name: "Riya C.",
        initials: "RC",
        color: "#ffc7d9",
        distance: "2.2 km",
        rating: 4.8,
        reviews: 25,
        tags: ["Indie", "Live music"],
        note: "Got tickets to a gig next month and a spare plus-one is welcome.",
      },
      {
        name: "Aman J.",
        initials: "AJ",
        color: "#bfe6d4",
        distance: "3.6 km",
        rating: 4.6,
        reviews: 10,
        tags: ["Rock", "Festivals"],
        note: "Festival regular. Happy to plan the day and travel together.",
      },
    ],
  },
  {
    id: "cycling",
    label: "Cycling",
    word: "go cycling",
    phrase: "cycling",
    icon: Bike,
    people: [
      {
        name: "Pooja N.",
        initials: "PN",
        color: "#bfe6d4",
        distance: "1.0 km",
        rating: 4.9,
        reviews: 17,
        tags: ["Morning rides", "25 km"],
        note: "Weekend morning rides at a relaxed pace. Helmets and chai included.",
      },
      {
        name: "Suresh L.",
        initials: "SL",
        color: "#bcd3ff",
        distance: "2.6 km",
        rating: 4.7,
        reviews: 13,
        tags: ["Long rides", "Trails"],
        note: "Training for a long-distance ride and looking for company.",
      },
    ],
  },
  {
    id: "travel",
    label: "Travel",
    word: "travel",
    phrase: "travel",
    icon: Plane,
    people: [
      {
        name: "Kavya D.",
        initials: "KD",
        color: "#ffe08a",
        distance: "1.7 km",
        rating: 4.8,
        reviews: 22,
        tags: ["Backpacking", "Budget"],
        note: "Planning a short trip soon. Splitting costs and sharing the planning.",
      },
      {
        name: "Nikhil S.",
        initials: "NS",
        color: "#ffc7d9",
        distance: "3.9 km",
        rating: 4.6,
        reviews: 7,
        tags: ["Solo to duo", "Culture"],
        note: "Done a few solo trips and ready to try one with a travel partner.",
      },
    ],
  },
];

const STEPS = [
  {
    title: "Discover people who like what you like",
    text: "Pick an activity and see people nearby, ranked by shared interests and distance.",
  },
  {
    title: "Send a request",
    text: "Nobody can message you out of the blue. Chat opens only after both of you say yes.",
  },
  {
    title: "Chat and make a plan",
    text: "Agree on a time and place, then meet in a public spot you both feel good about.",
  },
  {
    title: "Leave a review",
    text: "Rate your experience. Reviews feed the trust score everyone else sees.",
  },
];

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen];
}

function Avatar({ initials, color, size = 48 }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-[#0f1b33]"
      style={{ width: size, height: size, background: color }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

function Rating({ value, count }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
      <Star size={13} className="fill-[#ffb800] text-[#ffb800]" />
      {value.toFixed(1)}
      {count !== undefined && (
        <span className="font-normal text-slate-400">({count})</span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Navbar                                                             */
/* ------------------------------------------------------------------ */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition duration-300 ${
        scrolled
          ? "border-b border-[#dbe6fb] bg-[#f8faff]/85 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
        <Link
          to="/"
          className="font-display text-2xl font-extrabold text-[#2563eb]"
        >
          SocioConnect
        </Link>

        <div className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#how" className="transition hover:text-[#2563eb]">
            How it works
          </a>
          <a href="#trust" className="transition hover:text-[#2563eb]">
            Trust &amp; safety
          </a>
          <Link to="/about" className="transition hover:text-[#2563eb]">
            About
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Link
              to={user?.profileCompleted ? "/discover" : "/onboarding"}
              className="rounded-lg bg-[#2563eb] px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-300/40 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] active:scale-[0.97]"
            >
              Go to Discover
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-[#2563eb] transition hover:bg-[#e8f0ff]"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-[#2563eb] px-5 py-2 text-sm font-semibold text-white shadow-md shadow-blue-300/40 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] active:scale-[0.97]"
              >
                Join Now
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero: pick an activity, see people                                 */
/* ------------------------------------------------------------------ */

function PersonCard({ person, delay }) {
  return (
    <article
      className="card-rise flex gap-4 rounded-2xl border border-[#dbe6fb] bg-white p-4 transition hover:border-[#bcd3ff] hover:shadow-[0_8px_24px_-12px_rgba(37,99,235,0.35)]"
      style={{ animationDelay: `${delay}ms` }}
    >
      <Avatar initials={person.initials} color={person.color} />

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3 className="truncate font-display text-base font-bold">{person.name}</h3>
          <Rating value={person.rating} count={person.reviews} />
        </div>

        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
          <MapPin size={12} /> {person.distance} away
        </p>

        <p className="mt-2 line-clamp-2 min-h-[3rem] text-sm leading-6 text-slate-600">
          {person.note}
        </p>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 gap-1.5 overflow-hidden">
            {person.tags.map((t) => (
              <span
                key={t}
                className="whitespace-nowrap rounded-full bg-[#e8f0ff] px-2.5 py-1 text-xs font-medium text-[#1e40af]"
              >
                {t}
              </span>
            ))}
          </div>

          <button
            type="button"
            className="inline-flex shrink-0 cursor-default items-center gap-1.5 rounded-lg bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white"
          >
            <Send size={13} /> Send request
          </button>
        </div>
      </div>
    </article>
  );
}

function Hero() {
  const [active, setActive] = useState(0);
  const [userPicked, setUserPicked] = useState(false);
  const [stats, setStats] = useState(null); // real, anonymous numbers from the database

  // Load aggregate stats (member count + popular interests). If the request
  // fails or the database is empty, the section simply doesn't render.
  useEffect(() => {
    let cancelled = false;
    publicService
      .getStats()
      .then((data) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Gently cycle through activities until the visitor takes over.
  useEffect(() => {
    if (userPicked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setActive((i) => (i + 1) % ACTIVITIES.length),
      3800
    );
    return () => clearInterval(id);
  }, [userPicked]);

  const current = ACTIVITIES[active];

  return (
    <section className="relative overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-10 md:px-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:pb-28 lg:pt-16">
        {/* Left: copy */}
        <div>
          <h1
            className="rise font-display font-extrabold leading-[1.1] text-[#0f1b33]"
            style={{ fontSize: "clamp(2.5rem, 9vw, 4.25rem)" }}
            aria-live="polite"
          >
            <span className="block">Never</span>
            <span className="block h-[1.25em]">
              <span
                key={current.id}
                className="swap-in whitespace-nowrap rounded-lg bg-[#ffd24d] px-2"
              >
                {current.word}
              </span>
            </span>
            <span className="block">alone.</span>
          </h1>

          <p
            className="rise mt-6 max-w-xl text-lg leading-8 text-slate-600"
            style={{ animationDelay: "120ms" }}
          >
            SocioConnect helps you meet trustworthy people nearby who want to
            do the same things you do. Pick an activity, send a request, and
            chat once you both agree.
          </p>

          <div
            className="rise mt-8 flex flex-wrap gap-3"
            style={{ animationDelay: "220ms" }}
          >
            <Link
              to="/signup"
              className="rounded-xl bg-[#2563eb] px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-300/50 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] active:scale-[0.97]"
            >
              Find a companion
            </Link>
            <a
              href="#how"
              className="rounded-xl border border-slate-300 bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:border-[#2563eb] hover:text-[#2563eb]"
            >
              See how it works
            </a>
          </div>

          {stats?.members > 0 && (
            <div
              className="rise mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600"
              style={{ animationDelay: "280ms" }}
            >
              <span className="inline-flex items-center gap-2 font-semibold text-[#0f1b33]">
                <span className="live-dot h-2 w-2 rounded-full bg-emerald-500" />
                {stats.members.toLocaleString()}{" "}
                {stats.members === 1 ? "member" : "members"} so far
              </span>
              {stats.topInterests?.length > 0 && (
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-500">Popular:</span>
                  {stats.topInterests.slice(0, 4).map((i) => (
                    <span
                      key={i.name}
                      className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#1e40af] ring-1 ring-[#dbe6fb]"
                    >
                      {i.name}
                    </span>
                  ))}
                </span>
              )}
            </div>
          )}

          <div
            className="rise mt-10"
            style={{ animationDelay: "320ms" }}
          >
            <p className="mb-3 text-sm font-medium text-slate-500">
              What do you want company for?
            </p>
            <div
              role="tablist"
              aria-label="Choose an activity"
              className="flex flex-wrap gap-2"
            >
              {ACTIVITIES.map((a, i) => {
                const Icon = a.icon;
                const on = i === active;
                return (
                  <button
                    key={a.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => {
                      setActive(i);
                      setUserPicked(true);
                    }}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95 ${
                      on
                        ? "border-[#0f1b33] bg-[#0f1b33] text-white"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#2563eb] hover:text-[#2563eb]"
                    }`}
                  >
                    <Icon size={16} />
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: live preview */}
        <div
          className="rise rounded-3xl border border-[#dbe6fb] bg-[#f1f6ff] p-4 shadow-[0_30px_60px_-30px_rgba(37,99,235,0.35)] sm:p-5"
          style={{ animationDelay: "200ms" }}
        >
          <div className="mb-4 flex items-center justify-between px-1">
            <p className="font-display text-sm font-bold text-[#0f1b33]">
              People open to {current.phrase}
            </p>
          </div>

          <div key={current.id} className="space-y-3" role="tabpanel">
            {current.people.map((p, i) => {
              const k = `${current.id}-${p.name}`;
              return (
                <PersonCard
                  key={k}
                  person={p}
                  delay={i * 90}
                />
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  How it works: clickable steps with a live mock for each            */
/* ------------------------------------------------------------------ */

function MockDiscover() {
  const rows = [
    { n: "Ananya R.", i: "AR", c: "#bcd3ff", m: 92, t: "Trekking, photography" },
    { n: "Karthik M.", i: "KM", c: "#ffe08a", m: 85, t: "Trekking, camping" },
    { n: "Sana K.", i: "SK", c: "#ffc7d9", m: 71, t: "Photography" },
  ];
  return (
    <div className="space-y-3">
      <p className="font-display text-sm font-bold">Best matches for you</p>
      {rows.map((r, idx) => (
        <div
          key={r.n}
          className="card-rise flex items-center gap-3 rounded-xl border border-[#dbe6fb] bg-white p-3"
          style={{ animationDelay: `${idx * 70}ms` }}
        >
          <Avatar initials={r.i} color={r.c} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">{r.n}</span>
              <span className="text-xs font-semibold text-[#2563eb]">
                {r.m}% match
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e8f0ff]">
              <div
                className="h-full rounded-full bg-[#2563eb] transition-all duration-700"
                style={{ width: `${r.m}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-slate-500">Shared: {r.t}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function MockRequest() {
  const [state, setState] = useState(null); // null | "accepted" | "declined"
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#dbe6fb] bg-white p-4">
        <div className="flex items-center gap-3">
          <Avatar initials="MS" color="#ffc7d9" size={40} />
          <div>
            <p className="text-sm font-semibold">Meera S. wants to connect</p>
            <Rating value={4.8} count={31} />
          </div>
        </div>
        <p className="mt-3 rounded-lg bg-[#f1f6ff] p-3 text-sm text-slate-600">
          Hi! I saw you like thrillers too. Want to catch the Friday show?
        </p>

        {state === null ? (
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setState("accepted")}
              className="flex-1 rounded-lg bg-[#2563eb] py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] active:scale-95"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => setState("declined")}
              className="flex-1 rounded-lg border border-slate-200 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-95"
            >
              Decline
            </button>
          </div>
        ) : (
          <div
            className={`mt-4 flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
              state === "accepted"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {state === "accepted" ? <Check size={16} /> : null}
              {state === "accepted"
                ? "Accepted. Chat is now unlocked."
                : "Declined. They won't be able to message you."}
            </span>
            <button
              type="button"
              onClick={() => setState(null)}
              className="text-xs font-semibold underline underline-offset-2"
            >
              Undo
            </button>
          </div>
        )}
      </div>
      <p className="text-xs text-slate-500">
        You stay in control. Try accepting or declining.
      </p>
    </div>
  );
}

function MockChat() {
  const msgs = [
    { me: false, t: "Friday 8 pm show works for me!" },
    { me: true, t: "Perfect. Meet at the cinema entrance at 7:45?" },
    { me: false, t: "Done. See you there." },
  ];
  return (
    <div className="rounded-xl border border-[#dbe6fb] bg-white">
      <div className="flex items-center gap-2 border-b border-[#dbe6fb] px-4 py-3">
        <Avatar initials="MS" color="#ffc7d9" size={28} />
        <span className="text-sm font-semibold">Meera S.</span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Connected
        </span>
      </div>
      <div className="space-y-2 p-4">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={`card-rise flex ${m.me ? "justify-end" : "justify-start"}`}
            style={{ animationDelay: `${i * 160}ms` }}
          >
            <span
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                m.me
                  ? "rounded-br-sm bg-[#2563eb] text-white"
                  : "rounded-bl-sm bg-[#e8f0ff] text-slate-700"
              }`}
            >
              {m.t}
            </span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 border-t border-[#dbe6fb] px-4 py-3 text-xs text-slate-500">
        <Lock size={13} /> Only people you've both accepted can message you.
      </div>
    </div>
  );
}

function MockReview() {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [posted, setPosted] = useState(false);
  const shown = hover || rating;
  const labels = ["", "Not great", "Okay", "Good", "Great", "Wonderful"];

  return (
    <div className="rounded-xl border border-[#dbe6fb] bg-white p-4">
      <div className="flex items-center gap-3">
        <Avatar initials="MS" color="#ffc7d9" size={40} />
        <div>
          <p className="text-sm font-semibold">How was your movie night?</p>
          <p className="text-xs text-slate-500">with Meera S.</p>
        </div>
      </div>

      <div
        className="mt-4 flex items-center gap-1"
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onMouseEnter={() => setHover(n)}
            onClick={() => {
              setRating(n);
              setPosted(false);
            }}
            className="p-0.5 transition active:scale-90"
          >
            <Star
              size={28}
              className={`transition ${
                n <= shown
                  ? "fill-[#ffb800] text-[#ffb800]"
                  : "fill-transparent text-slate-300"
              }`}
            />
          </button>
        ))}
        <span className="ml-2 text-sm font-medium text-slate-600">
          {labels[shown]}
        </span>
      </div>

      <button
        type="button"
        disabled={!rating}
        onClick={() => setPosted(true)}
        className="mt-4 w-full rounded-lg bg-[#2563eb] py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
      >
        {posted ? "Review posted" : "Post review"}
      </button>
    </div>
  );
}

function HowItWorks() {
  const [step, setStep] = useState(0);
  const mocks = [<MockDiscover />, <MockRequest />, <MockChat />, <MockReview />];

  return (
    <section id="how" className="scroll-mt-20 bg-white py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <h2 className="max-w-2xl font-display text-4xl font-extrabold leading-tight md:text-5xl">
          From “anyone up for it?” to a plan, in four steps.
        </h2>

        <div className="mt-12 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div role="tablist" aria-label="How SocioConnect works" className="space-y-2">
            {STEPS.map((s, i) => {
              const on = i === step;
              return (
                <button
                  key={s.title}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setStep(i)}
                  className={`flex w-full gap-4 rounded-2xl border p-5 text-left transition ${
                    on
                      ? "border-[#bcd3ff] bg-[#f1f6ff]"
                      : "border-transparent hover:bg-[#f6f9ff]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold transition ${
                      on
                        ? "bg-[#2563eb] text-white"
                        : "bg-[#e8f0ff] text-[#2563eb]"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span>
                    <span className="block font-display text-lg font-bold">
                      {s.title}
                    </span>
                    {on && (
                      <span className="swap-in mt-1 block text-slate-600">
                        {s.text}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-[#dbe6fb] bg-[#f1f6ff] p-5 sm:p-7">
            <div key={step} role="tabpanel" className="swap-in block">
              {mocks[step]}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Trust                                                              */
/* ------------------------------------------------------------------ */

function TrustRing({ score = 92 }) {
  const [ref, seen] = useInView();
  const R = 58;
  const C = 2 * Math.PI * R;
  const offset = seen ? C * (1 - score / 100) : C;

  return (
    <div ref={ref} className="relative h-44 w-44 shrink-0">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        <circle cx="70" cy="70" r={R} fill="none" stroke="#1d2e55" strokeWidth="12" />
        <circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke="#ffd24d"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(0.2,0.7,0.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-extrabold text-white">
          {Math.round(score)}%
        </span>
        <span className="text-xs text-blue-200">trust score</span>
      </div>
    </div>
  );
}

function Trust() {
  const signals = [
    {
      icon: Star,
      title: "Ratings from real meetups",
      text: "Only people who actually met can review each other.",
    },
    {
      icon: ShieldCheck,
      title: "Sentiment analysis on reviews",
      text: "We read between the stars, so a polite “fine” doesn't hide a bad experience.",
    },
    {
      icon: BadgeCheck,
      title: "Mutual consent, always",
      text: "No cold messages. A request has to be accepted before anyone can chat.",
    },
  ];

  return (
    <section id="trust" className="scroll-mt-20 px-6 py-20 md:px-10 lg:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 rounded-[2rem] bg-[#0f1b33] p-8 text-white md:p-14 lg:grid-cols-[auto_1fr]">
        <TrustRing score={92} />

        <div>
          <h2 className="max-w-xl font-display text-3xl font-extrabold leading-tight md:text-4xl">
            Know who you're meeting before you say yes.
          </h2>

          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {signals.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1d2e55] text-[#ffd24d]">
                  <Icon size={20} />
                </span>
                <h3 className="font-display text-base font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-blue-200">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Final CTA + footer                                                 */
/* ------------------------------------------------------------------ */

function FinalCta() {
  return (
    <section className="px-6 pb-20 md:px-10 lg:pb-28">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#2563eb] p-8 text-white md:flex-row md:items-center md:p-14">
        <div>
          <h2 className="max-w-xl font-display text-3xl font-extrabold leading-tight md:text-5xl">
            Your next plan is one request away.
          </h2>
          <p className="mt-3 max-w-lg text-blue-100">
            Travel, movies, fitness, food, photography, music and more. Create
            your profile in a couple of minutes.
          </p>
        </div>

        <Link
          to="/signup"
          className="shrink-0 rounded-xl bg-[#ffd24d] px-8 py-4 font-bold text-[#0f1b33] transition hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.97]"
        >
          Create your account
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-[#dbe6fb] px-6 py-8 md:px-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-sm text-slate-500 sm:flex-row">
        <span className="font-display font-bold text-[#2563eb]">SocioConnect</span>
        <span>
          © {new Date().getFullYear()} SocioConnect. Connect through shared
          experiences.
        </span>
        <div className="flex gap-5">
          <Link to="/about" className="transition hover:text-[#2563eb]">
            About
          </Link>
          <Link to="/login" className="transition hover:text-[#2563eb]">
            Login
          </Link>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#f8faff] text-[#0f1b33]">
      <Nav />
      <main>
        <Hero />
        <HowItWorks />
        <Trust />
        <FinalCta />
      </main>
      <Footer />
    </div>
  );
}
