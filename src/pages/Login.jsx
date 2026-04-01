import { useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { FaShieldAlt, FaBolt } from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { CiLock } from "react-icons/ci";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!data.success) {
      alert(data.message);
      return;
    }

    // ROLE BASED REDIRECT
    if (data.role === "admin") {
      navigate("/admin");
    } else if (data.role === "driver") {
      navigate("/driver");
    } else {
      navigate("/user");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200 p-4">
      {/* MAIN CARD (IMPORTANT) */}
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* LEFT SIDE */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-700 text-white p-10">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 rounded-lg overflow-hidden">
                <img src="/assets/image/logo.jpeg" alt="PRide Logo" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">PRide</h1>
                <p className="text-xs text-purple-300 tracking-wider">
                  FAST • DELIVERY • RIDES
                </p>
              </div>
            </div>

            {/* Heading */}
            <h2 className="text-3xl font-bricolage font-semibold leading-tight mb-2">
              Welcome back to <br />
              <span className="text-indigo-300">PRide</span>
            </h2>

            <p className="text-indigo-200 text-sm mb-5">
              Continue your rides, deliveries, or start earning instantly.
            </p>

            {/* QUICK BENEFITS */}
            <div className="space-y-2 mb-5">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-indigo-300">✔</span>
                <p className="text-indigo-200">Track rides in real-time</p>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-indigo-300">✔</span>
                <p className="text-indigo-200">Manage deliveries easily</p>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-indigo-300">✔</span>
                <p className="text-indigo-200">Earn daily as a driver</p>
              </div>
            </div>

            {/* FEATURES CARDS (COMPACT 🔥) */}
            <div className="space-y-2">
              <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaShieldAlt className="text-indigo-300 text-sm" />
                </div>
                <p className="text-[13px]">Secure & safe login</p>
              </div>

              <div className="bg-white/10 p-3 rounded-lg flex items-center gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaBolt className="text-indigo-300 text-sm" />
                </div>
                <p className="text-[13px]">Fast access to your account</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <p className="text-xs text-indigo-300 mt-6">
            © 2026 PRide - Smart Mobility
          </p>
        </div>

        {/* RIGHT SIDE */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <h2 className="font-bricolage text-3xl sm:text-4xl font-semibold text-gray-800 mb-1">
            Login
          </h2>

          <p className="text-slate-400 text-sm mb-6">
            Welcome back! Please enter your details.
          </p>

          <div className="space-y-4">
            {/* Email */}
            <div className="relative">
              <MdOutlineEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 bg-slate-50 focus:outline-2 outline-indigo-400"
              />
            </div>

            {/* Password */}
            <div className="relative">
              <CiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-2 outline-indigo-400 bg-slate-50"
              />
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <label className="flex items-center gap-2">
                <input type="checkbox" className="accent-indigo-500" />
                Remember me
              </label>

              <span className="text-indigo-600 cursor-pointer font-medium hover:underline">
                Forgot password?
              </span>
            </div>

            <button
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-500 text-white py-3 rounded-xl font-medium shadow-md hover:opacity-90"
              onClick={handleLogin}
            >
              Login
            </button>

            <p className="text-center text-xs text-gray-400">
              Don’t have an account?
              <Link
                to={"/signup"}
                className="text-indigo-600 ml-1 font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
