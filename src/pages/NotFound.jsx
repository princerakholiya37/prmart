import { Link } from "react-router-dom";
import { FaArrowLeft, FaCompass, FaUserPlus } from "react-icons/fa";
import { MdOutlineLogin } from "react-icons/md";

export default function NotFound() {
  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-[#f8e3ec] to-[#e7b5ca] p-3 sm:p-4">
      <div className="mx-auto grid h-full w-full max-w-6xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-gradient-to-br from-[#6f0d33] via-[#8a113f] to-[#9d245a] p-10 text-white md:flex">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <div className="w-10 overflow-hidden rounded-lg">
                <img src="/assets/image/logo.jpeg" alt="PRide Logo" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">PR Mart</h1>
                <p className="text-xs tracking-wider text-rose-200">
                  SHOP SMART | BUY EASY | SAVE MORE
                </p>
              </div>
            </div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-rose-200/90">
              Error 404
            </p>

            <h2 className="mb-4 text-3xl font-bricolage font-semibold leading-tight">
              The page you wanted is missing,
              <br />
              but your account journey is still on track.
            </h2>

            <p className="mb-8 max-w-md text-sm text-rose-100">
              The link may be outdated or the page may have moved. Use the
              quick actions to login, create your account, or return to the
              main store experience.
            </p>

            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="rounded-xl bg-white/15 p-3">
                  <MdOutlineLogin className="text-lg text-rose-100" />
                </div>
                <div>
                  <p className="text-sm font-medium">Continue with login</p>
                  <p className="text-xs text-rose-100">
                    Access orders, wishlist, and saved account details.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="rounded-xl bg-white/15 p-3">
                  <FaUserPlus className="text-lg text-rose-100" />
                </div>
                <div>
                  <p className="text-sm font-medium">Create a new account</p>
                  <p className="text-xs text-rose-100">
                    Join quickly and start shopping with a fresh profile.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="rounded-xl bg-white/15 p-3">
                  <FaCompass className="text-lg text-rose-100" />
                </div>
                <div>
                  <p className="text-sm font-medium">Explore from home</p>
                  <p className="text-xs text-rose-100">
                    Head back to the homepage and browse current collections.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-xs text-rose-200"> © 2026 PR Mart - Smart Commerce</p>
        </div>

        <div className="flex items-center justify-center p-5 sm:p-8">
          <div className="w-full max-w-lg">
            <div className="mb-8 flex items-center gap-3 md:hidden">
              <div className="w-10 overflow-hidden rounded-lg">
                <img src="/assets/image/logo.jpeg" alt="PRide Logo" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-slate-900">PR Mart</h1>
                <p className="text-[11px] tracking-wider text-[#9d245a]">
                  SHOP SMART | BUY EASY | SAVE MORE
                </p>
              </div>
            </div>

            <div className="mb-5 inline-flex rounded-full border border-[#f1cedb] bg-[#fff5f8] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#9d245a]">
              404 Page Not Found
            </div>

            <h2 className="mb-3 font-bricolage text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
              Let's get you back to login or signup.
            </h2>

            <p className="mb-8 max-w-md text-sm leading-6 text-slate-500 sm:text-base">
              The page you opened is not available right now. You can return to
              your account, create a new one, or go back to the homepage in one
              tap.
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#9d245a] px-5 py-3.5 text-sm font-semibold text-white shadow-md transition hover:opacity-90"
              >
                <MdOutlineLogin className="text-lg" />
                Login
              </Link>

              <Link
                to="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#e5bfd0] bg-[#fff7fa] px-5 py-3.5 text-sm font-semibold text-[#9d245a] transition hover:bg-[#fff0f5]"
              >
                <FaUserPlus className="text-sm" />
                Create Account
              </Link>
            </div>

            <Link
              to="/"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#9d245a]"
            >
              <FaArrowLeft className="text-xs" />
              Back to homepage
            </Link>

            <div className="mt-8 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <p className="mb-2 text-sm font-semibold text-slate-800">
                Need a quick path?
              </p>
              <p className="text-sm leading-6 text-slate-500">
                Use <span className="font-medium text-slate-700">Login</span> if
                you already have an account, or choose{" "}
                <span className="font-medium text-slate-700">
                  Create Account
                </span>{" "}
                to start fresh.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
