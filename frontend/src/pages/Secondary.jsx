import AppLayout from "../components/AppLayout";
import { people } from "../data";
import {
  ChevronRight,
  ShieldCheck,
  Star,
  UserRound,
  Heart,
  LockKeyhole,
  Bell,
  CircleHelp,
  Sparkles,
} from "lucide-react";

export function Profile() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl space-y-6 text-slate-700">
        {/* Profile header */}
        <section className="overflow-hidden rounded-3xl border border-[#DFE9FA] bg-white shadow-[0_12px_40px_rgba(37,99,235,0.06)]">
          <div className="relative h-44 overflow-hidden bg-gradient-to-r from-[#DBEAFE] via-[#BFDBFE] to-[#FFF2BF] sm:h-52">
            <div className="absolute -right-8 -top-16 h-48 w-48 rounded-full border-[18px] border-white/40" />
            <div className="absolute bottom-[-55px] left-1/3 h-36 w-36 rounded-full bg-white/30 blur-xl" />
            <div className="absolute right-8 top-8 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/70 text-[#2563EB] shadow-sm">
              <Sparkles size={22} />
            </div>
          </div>

          <div className="px-6 pb-7 sm:px-9">
            <div className="relative -mt-14">
              <img
                src={people[1].img}
                alt="Rahul Sharma"
                className="h-28 w-28 rounded-3xl border-4 border-white bg-white object-cover shadow-md sm:h-32 sm:w-32"
              />
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight text-slate-800 sm:text-3xl">
                  Rahul Sharma
                </h1>
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F0FF] text-[#2563EB]"
                  title="Verified profile"
                >
                  <ShieldCheck size={16} />
                </span>
              </div>

              <p className="mt-2 text-sm text-slate-500">
                22 years old <span className="mx-1.5">·</span> Pune,
                Maharashtra
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F4E5AE] bg-[#FFFCF1] px-3.5 py-2 text-sm font-semibold text-slate-700">
                <Star size={17} className="fill-[#FFD24D] text-amber-500" />
                <span>4.8</span>
                <span className="font-normal text-slate-500">
                  (18 reviews)
                </span>
              </div>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600">
                Love traveling, meeting new people and capturing memories.
                Always excited to discover new places and share great
                experiences with others.
              </p>
            </div>

            {/* Interests */}
            <div className="mt-8 border-t border-[#E7EDF8] pt-6">
              <h2 className="font-bold text-slate-800">Interests</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Travel", "Photography", "Cricket", "Gym", "Music"].map(
                  (interest) => (
                    <span
                      className="rounded-full border border-[#F4E5AE] bg-[#FFF7D6] px-3.5 py-2 text-sm font-medium text-amber-900 transition hover:bg-[#FFEDAD]"
                      key={interest}
                    >
                      {interest}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Trust and verification */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#DFE9FA] bg-white p-6 shadow-[0_8px_25px_rgba(37,99,235,0.05)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2563EB]">
                <Star size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">Trust Score</h2>
                <p className="text-xs text-slate-500">
                  Community feedback indicator
                </p>
              </div>
            </div>
            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-extrabold text-[#2563EB]">
                85%
              </span>
              <span className="mb-1 text-sm text-slate-400">
                trust score
              </span>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#E8F0FF]">
              <div className="h-full w-[85%] rounded-full bg-[#60A5FA]" />
            </div>
          </div>

          <div className="rounded-2xl border border-[#D7F0E2] bg-white p-6 shadow-[0_8px_25px_rgba(37,99,235,0.05)]">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-800">
                  Account Verified
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Profile verification status
                </p>
              </div>
            </div>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Verified
            </div>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}

export function Reviews() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl space-y-7 text-slate-700">
        {/* Heading */}
        <section>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-white px-4 py-2 text-sm font-medium text-[#2563EB] shadow-sm">
            <Star size={16} className="fill-[#FFD24D] text-amber-500" />
            Community feedback
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
            Reviews<span className="text-[#2563EB]">.</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            Share your experiences, celebrate great companions, and help
            create a more welcoming community.
          </p>
        </section>

        <div className="grid items-start gap-6 md:grid-cols-[1fr_300px]">
          {/* Reviews list */}
          <section className="overflow-hidden rounded-3xl border border-[#DFE9FA] bg-white shadow-[0_12px_40px_rgba(37,99,235,0.06)]">
            <div className="flex items-center justify-between gap-3 border-b border-[#E7EDF8] px-5 py-5 sm:px-6">
              <div>
                <h2 className="font-extrabold text-slate-800">
                  Companion experiences
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Recent community reviews
                </p>
              </div>
              <span className="rounded-full bg-[#EEF4FF] px-3 py-1.5 text-xs font-bold text-[#2563EB]">
                {Math.min(people.length, 4)} reviews
              </span>
            </div>

            <div className="divide-y divide-[#E7EDF8]">
              {people.slice(0, 4).map((person, index) => (
                <article
                  className="p-5 transition hover:bg-[#FAFCFF] sm:p-6"
                  key={person.name}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={person.img}
                      alt={person.name}
                      className="h-11 w-11 rounded-2xl border border-[#DFE9FA] object-cover"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-slate-800">
                        {person.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Community member
                      </p>
                    </div>
                    <div
                      className="ml-auto flex shrink-0 gap-0.5 text-[#EAB308]"
                      aria-label="5 out of 5 stars"
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          size={14}
                          className="fill-current"
                        />
                      ))}
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-7 text-slate-600">
                    {index
                      ? "Very friendly and punctual. A lovely experience with great conversation and a positive attitude."
                      : "Great company! Had an amazing time and really enjoyed sharing the experience together."}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FFFCF1] px-2.5 py-1 text-xs font-medium text-amber-800">
                    <Heart size={13} />
                    Positive experience
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Add review */}
          <form
            className="rounded-3xl border border-[#DFE9FA] bg-white p-5 shadow-[0_12px_40px_rgba(37,99,235,0.06)] sm:p-6"
            onSubmit={(event) => event.preventDefault()}
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FF] text-[#2563EB]">
              <Star size={24} />
            </div>

            <h2 className="text-lg font-extrabold text-slate-800">
              Add a review
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Tell the community about your experience.
            </p>

            <label
              htmlFor="review-rating"
              className="mb-2 mt-6 block text-sm font-semibold text-slate-700"
            >
              Your rating
            </label>
            <div className="flex gap-1" id="review-rating">
              {[1, 2, 3, 4, 5].map((rating) => (
                <Star
                  key={rating}
                  size={27}
                  className="cursor-pointer text-[#EAB308] transition hover:scale-110"
                />
              ))}
            </div>

            <label
              htmlFor="review-text"
              className="mb-2 mt-6 block text-sm font-semibold text-slate-700"
            >
              Your experience
            </label>
            <textarea
              id="review-text"
              className="w-full rounded-xl border border-[#D8E3F5] bg-[#FAFCFF] px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#60A5FA] focus:bg-white focus:ring-4 focus:ring-[#DBEAFE]"
              rows={5}
              placeholder="Share your experience..."
            />

            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-[#2563EB] px-4 py-3 font-semibold text-white shadow-md shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-[#1D4ED8] focus:outline-none focus:ring-4 focus:ring-[#DBEAFE]"
            >
              Submit review
            </button>

            <p className="mt-3 text-center text-xs leading-5 text-slate-400">
              Be honest, kind, and respectful.
            </p>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}

export function SettingsPage() {
  const settings = [
    {
      title: "Account",
      description: "Update your personal information",
      icon: UserRound,
    },
    {
      title: "Privacy",
      description: "Manage your privacy settings",
      icon: LockKeyhole,
    },
    {
      title: "Notifications",
      description: "Manage your notifications",
      icon: Bell,
    },
    {
      title: "Security",
      description: "Change password and security",
      icon: ShieldCheck,
    },
    {
      title: "Help & Support",
      description: "Get help and support",
      icon: CircleHelp,
    },
  ];

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl text-slate-700">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-white px-4 py-2 text-sm font-medium text-[#2563EB] shadow-sm">
            <Sparkles size={15} />
            Make it yours
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
            Settings<span className="text-[#2563EB]">.</span>
          </h1>
          <p className="mt-3 text-sm leading-7 text-slate-500">
            Manage your account preferences and keep your experience
            comfortable and secure.
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#DFE9FA] bg-white shadow-[0_12px_40px_rgba(37,99,235,0.06)]">
          {settings.map(({ title, description, icon: Icon }, index) => (
            <button
              type="button"
              key={title}
              onClick={() => {
                // Connect each item to its settings page when available.
              }}
              className={`group flex w-full items-center gap-4 p-5 text-left transition hover:bg-[#F5F8FF] sm:p-6 ${
                index !== settings.length - 1
                  ? "border-b border-[#E7EDF8]"
                  : ""
              }`}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2563EB] transition group-hover:bg-[#2563EB] group-hover:text-white">
                <Icon size={21} />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-sm font-bold text-slate-800">
                  {title}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {description}
                </p>
              </div>

              <ChevronRight
                className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#2563EB]"
                size={19}
              />
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-2xl border border-[#F4E5AE] bg-[#FFFCF1] p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 shrink-0 text-amber-700" size={21} />
            <div>
              <h3 className="font-bold text-slate-800">
                Your account, your choices
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Review your privacy and security preferences to help keep
                your SocioConnect experience safe and comfortable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

export function About() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F8FAFF] px-5 py-10 text-slate-700 sm:px-8 sm:py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#DBEAFE]/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-16 h-80 w-80 rounded-full bg-[#FFF2BF]/50 blur-3xl"
      />

      <div className="relative mx-auto mt-6 max-w-2xl overflow-hidden rounded-3xl border border-[#DFE9FA] bg-white shadow-[0_20px_70px_rgba(37,99,235,0.10)] sm:mt-10">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#E8F0FF] via-[#F4F8FF] to-[#FFF8E4] px-7 py-10 sm:px-12 sm:py-12">
          <div className="absolute -right-6 -top-12 h-40 w-40 rounded-full border-[16px] border-white/50" />

          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2563EB] text-white shadow-lg shadow-blue-200">
              <Heart size={31} />
            </div>

            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#D9E6FC] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#2563EB]">
              <Sparkles size={14} />
              Built around connection
            </p>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-800 sm:text-4xl">
              Socio<span className="text-[#2563EB]">Connect</span>
              <span className="text-[#F0B929]">.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
              SocioConnect is a platform to help you find trusted companions
              for activities you love. Our mission is to build a safe,
              friendly, and welcoming community.
            </p>
          </div>
        </div>

        <div className="space-y-6 p-7 sm:p-12">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2563EB]">
              <UserRound size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Our mission</h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                To connect people and help them build meaningful
                relationships through shared interests and experiences.
              </p>
            </div>
          </div>

          <div className="h-px bg-[#E7EDF8]" />

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF4C7] text-amber-700">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Our values</h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                Trust, safety, respect, and community guide the experience
                we aim to create for everyone.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Trust", "Safety", "Respect", "Community"].map((value) => (
                  <span
                    key={value}
                    className="rounded-full border border-[#F4E5AE] bg-[#FFF7D6] px-3 py-1.5 text-xs font-semibold text-amber-900"
                  >
                    {value}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DCE8FC] bg-[#F5F8FF] p-5">
            <p className="text-sm leading-6 text-slate-600">
              Meaningful connections start with a simple hello. Thanks for
              being part of the SocioConnect community.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}