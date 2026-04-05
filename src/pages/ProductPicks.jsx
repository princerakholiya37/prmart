import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaHeart, FaLeaf, FaShoppingBag, FaStar } from "react-icons/fa";

const pickCards = [
  {
    title: "Top Rated Essentials",
    description: "Products consistently liked by users for quality, value, and repeat buying confidence.",
    icon: FaStar,
  },
  {
    title: "Healthy Everyday Picks",
    description: "Balanced grocery and personal care options that support daily routines with smart choices.",
    icon: FaLeaf,
  },
  {
    title: "Quick Reorder Favorites",
    description: "Popular items customers tend to buy again because they fit practical everyday needs.",
    icon: FaShoppingBag,
  },
];

export default function ProductPicks() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe7ef_0%,#fff8fb_42%,#fff_100%)] px-4 py-5 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="rounded-[2rem] bg-gradient-to-r from-[#7a143d] via-[#9d245a] to-[#c94f82] p-5 text-white shadow-[0_24px_70px_rgba(157,36,90,0.22)] sm:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                Product Picks
              </p>
              <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">
                Trusted categories and dependable shopping choices
              </h1>
              <p className="mt-3 text-sm text-rose-50/90 sm:text-base">
                Discover curated product directions that help users shop faster with more confidence.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/products")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
            >
              <FaArrowLeft />
              Browse Products
            </button>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.95fr]">
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {pickCards.map((card) => {
              const Icon = card.icon;

              return (
                <article
                  key={card.title}
                  className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe4ee] text-[#9d245a]">
                    <Icon />
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">
                    {card.title}
                  </h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">
                    {card.description}
                  </p>
                </article>
              );
            })}
          </section>

          <aside className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
              Smart Selection
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
              How product picks help users
            </h2>

            <div className="mt-6 space-y-4">
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-900">Less decision fatigue</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Focused recommendations reduce time spent comparing too many similar items.
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-[#fff5f8] p-4">
                <p className="text-sm font-semibold text-slate-900">Higher trust</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Clear top-rated and frequently chosen product groups improve purchase confidence.
                </p>
              </div>
              <div className="rounded-[1.5rem] bg-slate-50 p-4">
                <div className="flex items-center gap-3 text-[#9d245a]">
                  <FaHeart />
                  <p className="text-sm font-semibold">Good for repeat customers</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Familiar product direction supports faster reorder behaviour and smoother daily shopping.
                </p>
              </div>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
