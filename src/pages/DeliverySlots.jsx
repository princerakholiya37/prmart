import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBolt, FaCalendarCheck, FaClock, FaMapMarkedAlt } from "react-icons/fa";

const slotCards = [
  {
    title: "Same-Day Express",
    detail: "Best for urgent essentials in supported city zones.",
    time: "Within 4-6 hours",
  },
  {
    title: "Scheduled Delivery",
    detail: "Choose a convenient day and preferred delivery window.",
    time: "Morning, afternoon, or evening",
  },
  {
    title: "Weekend Convenience",
    detail: "Comfortable slot planning for family orders and bulk shopping.",
    time: "Saturday and Sunday windows",
  },
];

export default function DeliverySlots() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Delivery Slots
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Flexible delivery options built around your schedule
              </h1>
              <p className="mt-3 text-sm text-rose-50/90 sm:text-base">
                Choose fast, scheduled, or weekend-friendly delivery windows for smoother checkout planning.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/user")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Back to Home
            </button>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {slotCards.map((slot) => (
                <article
                  key={slot.title}
                  className="rounded-[1.7rem] border border-slate-100 bg-slate-50 p-5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe4ee] text-[#9d245a]">
                    <FaCalendarCheck />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">
                    {slot.title}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {slot.detail}
                  </p>
                  <p className="mt-4 text-sm font-semibold text-[#9d245a]">
                    {slot.time}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff1f6] text-[#9d245a]">
                  <FaClock />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#9d245a]">
                    Why It Helps
                  </p>
                  <h3 className="mt-1 text-xl font-semibold text-slate-900">
                    Better timing, less waiting
                  </h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Delivery slot planning makes repeat shopping easier for working users, families, and busy households.
              </p>
            </section>

            <section className="rounded-[2rem] bg-[linear-gradient(135deg,#fff5f8_0%,#ffeaf2_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-center gap-3 text-[#9d245a]">
                <FaBolt />
                <p className="text-sm font-semibold">Fast checkout pairing</p>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="flex items-center gap-3 rounded-[1.2rem] bg-white/80 px-4 py-3">
                  <FaMapMarkedAlt className="text-[#9d245a]" />
                  Track address and slot convenience together.
                </div>
                <div className="flex items-center gap-3 rounded-[1.2rem] bg-white/80 px-4 py-3">
                  <FaClock className="text-[#9d245a]" />
                  Reduce missed deliveries with clearer time ranges.
                </div>
              </div>
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}
