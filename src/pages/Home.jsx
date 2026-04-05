import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaArrowRight,
  FaBoxOpen,
  FaHeadset,
  FaHeart,
  FaMapMarkerAlt,
  FaSearch,
  FaSignOutAlt,
  FaUserCircle,
} from "react-icons/fa";
import { getWishlistItems } from "../utils/wishlist";
import { fetchMyOrders } from "../services/orders";

const highlights = [
  {
    title: "Fast delivery slots",
    description: "Choose from same-day and scheduled delivery options.",
    path: "/delivery-slots",
  },
  {
    title: "Trusted product picks",
    description: "Browse top-rated essentials and trending store items.",
    path: "/product-picks",
  },
  {
    title: "Easy order tracking",
    description: "Stay updated from checkout to doorstep delivery.",
    path: "/order-tracking-info",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const storedUser = sessionStorage.getItem("prideUser");

    if (!storedUser) {
      navigate("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      setWishlistCount(getWishlistItems().length);

      if (parsedUser?.email) {
        fetchMyOrders(parsedUser.email)
          .then((data) => setOrders(data))
          .catch((error) => {
            console.error("Failed to load home orders", error);
          });
      }
    } catch (error) {
      console.error("Failed to read user session", error);
      sessionStorage.removeItem("prideUser");
      navigate("/");
    }
  }, [navigate]);

  const firstName = useMemo(() => {
    if (!user?.name) return "User";
    return user.name.trim().split(" ")[0];
  }, [user]);

  const quickStats = useMemo(() => {
    const totalSpent = orders.reduce(
      (total, order) => total + Number(order.amount || 0),
      0,
    );

    return [
      { label: "Orders", value: orders.length, note: "Paid orders saved" },
      { label: "Wishlist", value: wishlistCount, note: "Saved for later" },
      { label: "Spending", value: `Rs ${totalSpent}`, note: "Across paid purchases" },
    ];
  }, [orders, wishlistCount]);

  const recentOrders = useMemo(() => orders.slice(0, 3), [orders]);

  const handleLogout = () => {
    sessionStorage.removeItem("prideUser");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#ffe7ef_0%,#fff8fb_42%,#fff_100%)] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] border border-[#f3d3df] bg-white/90 px-4 py-4 shadow-[0_20px_60px_rgba(157,36,90,0.12)] backdrop-blur sm:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-2xl ring-2 ring-[#f6d3e0]">
                <img
                  src="/assets/image/logo.jpeg"
                  alt="PR Mart logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#9d245a]">
                  PR Mart
                </p>
                <h1 className="text-xl font-semibold sm:text-2xl">
                  Welcome back, {firstName}
                </h1>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
                  Signed in as
                </p>
                <p className="mt-1 text-sm font-medium text-slate-700 break-all">
                  {user?.email || "guest@prmart.com"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#9d245a] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#861d4c]"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.45fr_0.95fr]">
          <section className="rounded-[2rem] bg-gradient-to-br from-[#7a143d] via-[#9d245a] to-[#c94f82] px-5 py-6 text-white shadow-[0_24px_70px_rgba(157,36,90,0.26)] sm:px-7 sm:py-8">
            <div className="flex flex-col gap-6">
              <div className="max-w-2xl">
                <p className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-rose-100">
                  User Home
                </p>
                <h2 className="mt-4 text-3xl font-semibold leading-tight sm:text-4xl">
                  Your shopping dashboard is ready from the first screen.
                </h2>
                <p className="mt-4 max-w-xl text-sm text-rose-50/90 sm:text-base">
                  Browse products, track recent activity, and jump into your next
                  order with a layout that stays clean on mobile and desktop.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {quickStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[1.6rem] border border-white/15 bg-white/10 p-4 backdrop-blur"
                  >
                    <p className="text-xs uppercase tracking-[0.28em] text-rose-100/80">
                      {stat.label}
                    </p>
                    <p className="mt-3 text-2xl font-semibold">{stat.value}</p>
                    <p className="mt-2 text-sm text-rose-50/85">{stat.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => navigate("/products")}
                  className="inline-flex items-center justify-center gap-2 rounded-[1.4rem] bg-white px-5 py-4 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
                >
                  <FaSearch />
                  Start Shopping
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/wishlist")}
                  className="inline-flex items-center justify-center gap-2 rounded-[1.4rem] border border-white/25 bg-white/10 px-5 py-4 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  <FaHeart />
                  Wishlist ({wishlistCount})
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/orders")}
                  className="inline-flex items-center justify-center gap-2 rounded-[1.4rem] border border-white/25 bg-white/10 px-5 py-4 text-sm font-semibold text-white transition hover:bg-white/15 sm:col-span-2"
                >
                  <FaBoxOpen />
                  View My Orders
                </button>
              </div>
            </div>
          </section>

          <aside className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Profile Snapshot
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-slate-900">
                  Account overview
                </h3>
              </div>
              <div className="grid h-14 w-14 place-items-center rounded-3xl bg-rose-50 text-[#9d245a]">
                <FaUserCircle className="text-3xl" />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="rounded-[1.4rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Name
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {user?.name || "PR Mart User"}
                </p>
              </div>
              <div className="rounded-[1.4rem] bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  Mobile
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-800">
                  {user?.mobile || "Not added yet"}
                </p>
              </div>
              <div className="rounded-[1.4rem] bg-[#fff1f6] p-4 text-[#7a143d]">
                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt />
                  <p className="text-sm font-semibold">Delivery address</p>
                </div>
                <p className="mt-3 text-sm leading-6 text-[#8a3357]">
                  Add your saved address to speed up checkout and order tracking.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="mt-4 rounded-[1rem] bg-white px-4 py-3 text-sm font-semibold text-[#9d245a] transition hover:bg-rose-50"
                >
                  Open My Profile
                </button>
              </div>
            </div>
          </aside>

          <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Quick Access
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  Everything important in one place
                </h3>
              </div>
              <p className="text-sm text-slate-500">
                Optimized for phones, tablets, and large screens.
              </p>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {highlights.map((item, index) => {
                const icons = [FaBoxOpen, FaHeart, FaHeadset];
                const Icon = icons[index];

                return (
                  <div
                    key={item.title}
                    className="rounded-[1.6rem] border border-slate-100 bg-slate-50 p-5 transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe4ee] text-[#9d245a]">
                      <Icon />
                    </div>
                    <h4 className="mt-4 text-lg font-semibold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {item.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(item.path)}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#9d245a]"
                    >
                      Explore
                      <FaArrowRight className="text-xs" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[2rem] border border-[#f3d3df] bg-white p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#9d245a]">
                  Recent Orders
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-slate-900">
                  Latest activity
                </h3>
              </div>
              <button
                type="button"
                onClick={() => navigate("/orders")}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                View all
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {recentOrders.length ? recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col gap-4 rounded-[1.5rem] border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-base font-semibold text-slate-900">
                      {order.items?.[0]?.name || "Order"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="rounded-full bg-[#ffe4ee] px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9d245a]">
                      {order.payment_status}
                    </span>
                    <p className="text-base font-semibold text-slate-900">
                      Rs {order.amount}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
                  No paid orders yet. Your recent checkout history will appear here.
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
