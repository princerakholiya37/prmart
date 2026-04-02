import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-purple-800 flex items-center justify-center px-4 py-10">
      <div className="max-w-3xl w-full rounded-[2rem] bg-white/10 border border-white/20 p-10 shadow-2xl backdrop-blur-xl text-center text-white">
        <div className="inline-flex items-center justify-center h-24 w-24 rounded-full bg-white/10 mx-auto mb-6">
          <span className="text-4xl font-bold">404</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-semibold mb-4 tracking-tight">
          Page not found
        </h1>
        <p className="max-w-xl mx-auto text-sm sm:text-base text-slate-300 mb-8">
          The URL you entered does not exist or has been moved. Let’s get you back on track.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
          >
            Go to homepage
          </Link>
          <Link
            to="/signup"
            className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
