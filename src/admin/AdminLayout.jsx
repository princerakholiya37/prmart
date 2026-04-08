import { NavLink } from "react-router-dom";
import {
  FaBoxOpen,
  FaChartPie,
  FaClipboardList,
  FaHome,
  FaSignOutAlt,
  FaUsers,
} from "react-icons/fa";

const navItems = [
  { label: "Dashboard", icon: FaHome, path: "/admin" },
  { label: "Products", icon: FaBoxOpen, path: "/admin/products" },
  { label: "Orders", icon: FaClipboardList, path: "/admin/orders" },
  { label: "Customers", icon: FaUsers, path: "/admin/customers" },
  { label: "Analytics", icon: FaChartPie, path: "/admin/analytics" },
];

export default function AdminLayout({
  adminName,
  adminEmail,
  children,
  onLogout,
}) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#f6e4ec_0%,#fff8fb_42%,#ffffff_100%)] text-slate-900">
      <div className="mx-auto grid min-h-screen gap-6 px-4 py-5 sm:px-6 lg:grid-cols-[270px_1fr] lg:px-8">
        <aside className="rounded-[2rem] bg-gradient-to-br from-[#6f0d33] via-[#8f1d4a] to-[#bf4c7d] p-5 text-white shadow-[0_24px_70px_rgba(111,13,51,0.28)] sm:p-6">
          <div className="flex h-full flex-col">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-2xl ring-2 ring-white/25">
                <img
                  src="/assets/image/logo.jpeg"
                  alt="PR Mart logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rose-100">
                  Admin Panel
                </p>
                <h1 className="mt-1 text-xl font-semibold">PR Mart</h1>
              </div>
            </div>

            <div className="mt-8 rounded-[1.7rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.24em] text-rose-100/80">
                Signed in as
              </p>
              <h2 className="mt-3 text-xl font-semibold">{adminName}</h2>
              <p className="mt-2 break-all text-sm text-rose-50/85">{adminEmail}</p>
            </div>

            <div className="mt-8 space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;

                if (!item.path) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-[1.35rem] border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white/60"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10">
                        <Icon />
                      </div>
                      {item.label}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    end={item.path === "/admin"}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-[1.35rem] border px-4 py-3 text-sm font-semibold transition ${
                        isActive
                          ? "border-white/20 bg-white text-[#8f1d4a]"
                          : "border-white/10 bg-white/10 text-white/95 hover:bg-white/15"
                      }`
                    }
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/5">
                      <Icon />
                    </div>
                    {item.label}
                  </NavLink>
                );
              })}
            </div>

            <div className="mt-auto rounded-[1.7rem] border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p className="text-sm font-semibold text-white">Need a quick exit?</p>
              <p className="mt-2 text-sm leading-6 text-rose-50/80">
                Sign out safely and return to the main login screen.
              </p>
              <button
                type="button"
                onClick={onLogout}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[1.2rem] bg-white px-4 py-3 text-sm font-semibold text-[#8f1d4a] transition hover:bg-rose-50"
              >
                <FaSignOutAlt />
                Logout
              </button>
            </div>
          </div>
        </aside>

        <div>{children}</div>
      </div>
    </div>
  );
}
