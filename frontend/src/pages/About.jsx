import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import {
  Compass,
  Heart,
  MessageCircle,
  MapPin,
  Star,
  ShieldCheck,
  ArrowRight,
  Users,
  Target,
  Coffee,
  Mountain,
  Film,
  Plane,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

const features = [
  {
    icon: Compass,
    title: "Discover",
    description:
      "Find potential companions based on shared interests, location and compatibility.",
  },
  {
    icon: Heart,
    title: "Connect",
    description:
      "Send connection requests and communicate after both users agree to connect.",
  },
  {
    icon: MessageCircle,
    title: "Chat",
    description:
      "Privately message your accepted connections and plan activities together.",
  },
  {
    icon: MapPin,
    title: "Nearby People",
    description:
      "Discover potential companions who are closer to your location.",
  },
  {
    icon: Star,
    title: "Reviews",
    description:
      "Share ratings and reviews with matched companions after interacting.",
  },
  {
    icon: ShieldCheck,
    title: "Trust Scores",
    description:
      "Explore AI-assisted trust indicators informed by reviews and platform activity.",
  },
];

const activities = [
  {
    icon: Coffee,
    title: "Café hopping",
    description: "Find a coffee companion",
    background: "bg-[#eff6ff]",
    iconBackground: "bg-white",
    accent: "text-[#2563eb]",
  },
  {
    icon: Mountain,
    title: "Explore outdoors",
    description: "Make memories together",
    background: "bg-[#eaf7ff]",
    iconBackground: "bg-white",
    accent: "text-[#2563eb]",
  },
  {
    icon: Film,
    title: "Movie nights",
    description: "Find your movie buddy",
    background: "bg-[#fff8df]",
    iconBackground: "bg-white",
    accent: "text-slate-800",
  },
  {
    icon: Plane,
    title: "Travel together",
    description: "Discover new places",
    background: "bg-[#f1f7ff]",
    iconBackground: "bg-white",
    accent: "text-[#2563eb]",
  },
];

function Brand() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5"
      aria-label="SocioConnect home"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#dbe6fb] bg-[#eff6ff] text-[#2563eb]">
        <Heart size={22} fill="#2563eb" strokeWidth={2.5} />
      </span>

      <span className="text-xl font-extrabold tracking-tight text-slate-800">
        Socio<span className="text-[#2563eb]">Connect</span>
      </span>
    </Link>
  );
}

function SectionLabel({ children }) {
  return (
    <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#2563eb]">
      {children}
    </p>
  );
}

function Feature({ icon: Icon, title, description }) {
  return (
    <article className="group rounded-2xl border border-[#dbe6fb] bg-white p-6 shadow-[0_6px_24px_rgba(37,99,235,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#93c5fd] hover:shadow-[0_14px_32px_rgba(37,99,235,0.10)]">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#dbe6fb] bg-[#eff6ff] text-[#2563eb] transition duration-300 group-hover:scale-105 group-hover:bg-[#dbeafe]">
        <Icon size={27} strokeWidth={1.9} />
      </div>

      <h3 className="mt-5 text-xl font-bold text-slate-800">
        {title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-slate-600">
        {description}
      </p>
    </article>
  );
}

export default function About({ embedded = false }) {
  const { isAuthenticated } = useAuth();
  const primaryPath = isAuthenticated ? "/discover" : "/signup";
  const primaryLabel = isAuthenticated ? "Go to Discover" : "Find Your Companions";
  const secondaryPath = isAuthenticated ? "/chats" : "/";
  const secondaryLabel = isAuthenticated ? "Open Chats" : "Explore Home";

  return (
    <div className={embedded ? "overflow-hidden text-slate-800" : "min-h-screen overflow-hidden bg-[#f8faff] text-slate-800"}>
      {/* Navigation */}
      {!embedded && (
        <header className="sticky top-0 z-20 border-b border-[#dbe6fb] bg-white/95 backdrop-blur-xl">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
            <Brand />

            <Link
              to={primaryPath}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1d4ed8] focus:outline-none focus:ring-4 focus:ring-[#bfdbfe]"
            >
              {isAuthenticated ? "Back to Discover" : "Get Started"}
              <ArrowRight size={16} />
            </Link>
          </nav>
        </header>
      )}

      <main>
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <div className="absolute -right-32 -top-28 -z-10 h-96 w-96 rounded-full bg-[#dbeafe]/70 blur-3xl" />
          <div className="absolute -bottom-24 -left-32 -z-10 h-96 w-96 rounded-full bg-[#eff6ff] blur-3xl" />

          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-2 lg:py-28">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#dbe6fb] bg-white px-4 py-2 text-sm font-semibold text-[#2563eb] shadow-sm">
                <Sparkles size={17} />
                Better experiences, together
              </div>

              <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                Find your people.
                <span className="mt-2 block text-[#2563eb]">
                  Share your world.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 md:text-lg">
                Love exploring cafés, watching movies, travelling
                or trying something new? SocioConnect helps you
                discover companions who share your interests and
                make everyday experiences more meaningful.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to={primaryPath}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-7 py-3.5 font-bold text-white shadow-lg shadow-blue-200/60 transition hover:-translate-y-0.5 hover:bg-[#1d4ed8] hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-[#bfdbfe]"
                >
                  {primaryLabel}
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to={secondaryPath}
                  className="rounded-xl border border-[#dbe6fb] bg-white px-7 py-3.5 font-semibold text-slate-700 transition hover:border-[#93c5fd] hover:bg-[#eff6ff] hover:text-[#2563eb]"
                >
                  {secondaryLabel}
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
                {[
                  "Shared interests",
                  "Meaningful connections",
                  "Shared experiences",
                ].map((item) => (
                  <span key={item} className="inline-flex items-center gap-2">
                    <CheckCircle2
                      size={16}
                      className="text-[#2563eb]"
                    />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {/* Companion illustration */}
            <div className="relative mx-auto w-full max-w-lg">
              <div className="absolute inset-5 rounded-[3rem] bg-[#dbeafe] opacity-70 blur-2xl" />

              <div className="relative rounded-[2rem] border border-[#dbe6fb] bg-white/90 p-5 shadow-[0_24px_70px_rgba(37,99,235,0.12)] backdrop-blur">
                <div className="flex items-center justify-between gap-3 px-2 pb-5">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Your next adventure
                    </p>

                    <h2 className="mt-1 text-xl font-extrabold text-slate-800">
                      Starts with a connection
                    </h2>
                  </div>

                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
                    <Heart size={24} fill="#2563eb" />
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {activities.map((activity) => {
                    const Icon = activity.icon;

                    return (
                      <div
                        key={activity.title}
                        className={`rounded-2xl border border-white p-4 sm:p-5 ${activity.background}`}
                      >
                        <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${activity.iconBackground} shadow-sm`}>
                          <Icon
                            size={28}
                            className={activity.accent}
                          />
                        </div>

                        <h3 className="mt-5 font-bold text-slate-800">
                          {activity.title}
                        </h3>

                        <p className="mt-1 text-sm leading-5 text-slate-600">
                          {activity.description}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#dbe6fb] bg-white p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff4c2] text-slate-800">
                    <Users size={22} />
                  </span>

                  <div>
                    <p className="font-bold text-slate-800">
                      Common interests, new connections
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Find activities you both enjoy.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="border-y border-[#dbe6fb] bg-white py-16 md:py-20">
          <div className="mx-auto max-w-4xl px-5 text-center md:px-8">
            <SectionLabel>About SocioConnect</SectionLabel>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 md:text-4xl">
              Good experiences are even better together.
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-600 md:text-lg">
              SocioConnect is a social companion discovery
              platform designed to help people find trustworthy
              companions for activities, travel, movies, exercise,
              cafés, hiking and everyday experiences. Our goal is
              to make it easier to turn shared interests into
              opportunities for connection.
            </p>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel>What you can do</SectionLabel>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 md:text-4xl">
              Everything starts with a shared interest.
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Discover new possibilities with features designed
              to help you connect, communicate and build
              meaningful experiences.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Feature key={feature.title} {...feature} />
            ))}
          </div>
        </section>

        {/* Compatibility */}
        <section className="border-y border-[#dbe6fb] bg-gradient-to-br from-[#eff6ff] via-white to-[#f8faff] py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <SectionLabel>Smarter discovery</SectionLabel>

              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 md:text-4xl">
                How compatibility works
              </h2>

              <p className="mt-4 leading-7 text-slate-600">
                Compatibility combines shared interests and
                geographical proximity to help identify
                potentially suitable companions.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <article className="rounded-3xl border border-[#dbe6fb] bg-white p-7 shadow-sm md:p-9">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eff6ff] text-[#2563eb]">
                  <Target size={29} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-800">
                  Interest compatibility
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  The more interests two people share, the higher
                  their interest compatibility score.
                </p>

                <div className="mt-7 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-500">
                    Score contribution
                  </span>

                  <span className="text-lg font-extrabold text-[#2563eb]">
                    Up to 70 points
                  </span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e8f0ff]">
                  <div className="h-full w-[70%] rounded-full bg-[#2563eb]" />
                </div>
              </article>

              <article className="rounded-3xl border border-[#dbe6fb] bg-white p-7 shadow-sm md:p-9">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff4c2] text-slate-800">
                  <MapPin size={29} />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-800">
                  Distance compatibility
                </h3>

                <p className="mt-3 leading-7 text-slate-600">
                  Latitude and longitude are used with the
                  Haversine formula to estimate the distance
                  between users.
                </p>

                <div className="mt-7 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-slate-500">
                    Score contribution
                  </span>

                  <span className="text-lg font-extrabold text-[#2563eb]">
                    Up to 30 points
                  </span>
                </div>

                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e8f0ff]">
                  <div className="h-full w-[30%] rounded-full bg-[#60a5fa]" />
                </div>
              </article>
            </div>

            <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-6 text-slate-500">
              These values describe the stated scoring contributions;
              actual results depend on the platform&apos;s configured
              compatibility logic and available user data.
            </p>
          </div>
        </section>

        {/* Trust and safety */}
        <section className="mx-auto max-w-5xl px-5 py-20 md:px-8 md:py-24">
          <div className="rounded-3xl border border-[#dbe6fb] bg-white p-7 shadow-[0_8px_30px_rgba(37,99,235,0.06)] md:p-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#dbe6fb] bg-[#eff6ff] text-[#2563eb]">
                <ShieldCheck size={34} />
              </div>

              <div>
                <SectionLabel>Trust and transparency</SectionLabel>

                <h2 className="mt-2 text-2xl font-extrabold text-slate-800 md:text-3xl">
                  AI-assisted trust indicators
                </h2>

                <p className="mt-4 leading-8 text-slate-600">
                  Reviews can be analysed for positive, neutral
                  or negative sentiment. When the configured AI
                  service is unavailable, SocioConnect can use its
                  offline rule-based sentiment analyser as a
                  fallback.
                </p>

                <div className="mt-6 rounded-2xl border border-[#f5d56b] bg-[#fff9df] p-5">
                  <p className="text-sm leading-7 text-slate-700">
                    <strong className="text-slate-800">
                      Important:
                    </strong>{" "}
                    Trust scores are supporting indicators based on
                    platform activity and reviews. They do not
                    guarantee a person&apos;s identity, behaviour,
                    reliability or personal safety. Always use your
                    own judgement when meeting someone.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Call to action */}
        <section className="px-5 pb-20 md:px-8 md:pb-24">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#1d4ed8] bg-[#2563eb] px-6 py-14 text-center shadow-xl shadow-blue-200/60 md:px-12 md:py-20">
            <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border-[40px] border-white/10" />
            <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border-[45px] border-white/10" />

            <div className="relative">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#dbeafe]">
                Your next chapter awaits
              </p>

              <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
                Don&apos;t let going alone stop you.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl leading-8 text-blue-100">
                Discover people who enjoy the same activities,
                build new friendships and create shared
                experiences.
              </p>

              <Link
                to={primaryPath}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffd24d] px-8 py-3.5 font-bold text-slate-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffe080] focus:outline-none focus:ring-4 focus:ring-white/40"
              >
                {isAuthenticated ? "Back to Discover" : "Join SocioConnect"}
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      {!embedded && (
        <footer className="border-t border-[#dbe6fb] bg-white">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-center sm:flex-row sm:text-left md:px-8">
            <Brand />

            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} SocioConnect. Built
              for shared experiences.
            </p>

            <Link
              to={isAuthenticated ? "/discover" : "/"}
              className="text-sm font-semibold text-[#2563eb] transition hover:text-[#1d4ed8]"
            >
              {isAuthenticated ? "Back to Discover" : "Back to Home"}
            </Link>
          </div>
        </footer>
      )}
    </div>
  );
}