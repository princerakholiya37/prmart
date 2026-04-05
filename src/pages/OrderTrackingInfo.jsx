import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaBoxOpen, FaCheckCircle, FaShippingFast, FaTruck } from "react-icons/fa";

const steps = [
  {
    title: "Order Confirmed",
    detail: "Payment is completed and the order is registered in the system.",
    icon: FaCheckCircle,
  },
  {
    title: "Packed",
    detail: "The admin team prepares your products and secures them for dispatch.",
    icon: FaBoxOpen,
  },
  {
    title: "Shipped",
    detail: "The parcel leaves the store and moves through delivery transit.",
    icon: FaShippingFast,
  },
  {
    title: "Delivered",
    detail: "The order reaches the customer and is marked as complete.",
    icon: FaTruck,
  },
];

export default function OrderTrackingInfo() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe6ee_0%,#fff7fa_45%,#ffffff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Order Tracking
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Clear order status from checkout to doorstep
              </h1>
              <p className="mt-3 text-sm text-rose-50/90 sm:text-base">
                Users can understand each stage of delivery and know when cancellation is still allowed.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/orders")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              View My Orders
            </button>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="space-y-4">
              {steps.map((step, index) => {
                const Icon = step.icon;

                return (
                  <article
                    key={step.title}
                    className="flex flex-col gap-4 rounded-[1.7rem] border border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-start"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ffe4ee] text-[#9d245a]">
                      <Icon />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                        Step {index + 1}
                      </p>
                      <h2 className="mt-2 text-xl font-semibold text-slate-900">
                        {step.title}
                      </h2>
                      <p className="mt-3 text-sm leading-7 text-slate-600">
                        {step.detail}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <aside className="space-y-6">
            <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                Cancellation Rule
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">
                Allowed before packing only
              </h2>
              <p className="mt-4 text-sm leading-7 text-slate-600">
                Users can cancel while the order is still in the confirmed stage. Once admin marks it packed, shipped, or delivered, cancellation is locked.
              </p>
            </section>

            <section className="rounded-[2rem] bg-[linear-gradient(135deg,#fffafc_0%,#fff1f6_52%,#fff8ef_100%)] p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
              <p className="text-sm font-semibold text-[#9d245a]">
                Admin-controlled live updates
              </p>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                <div className="rounded-[1.2rem] bg-white/80 px-4 py-3">
                  Admin changes order status from the admin orders panel.
                </div>
                <div className="rounded-[1.2rem] bg-white/80 px-4 py-3">
                  User success and order pages reflect packed, shipped, and delivered states.
                </div>
              </div>
            </section>
          </aside>
        </main>
      </div>
    </div>
  );
}
