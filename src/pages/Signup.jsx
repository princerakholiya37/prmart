import { useState } from "react";
import { supabase } from "../supabaseClient";
import { Link } from "react-router-dom";
import {
  FaUser,
  FaPhone,
  FaEnvelope,
  FaLock,
  FaCar,
  FaUserPlus,
  FaIdCard,
  FaRocket,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

export default function Signup() {
  const [role, setRole] = useState("user");
  const [show, setShow] = useState(false);

  // const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [verified, setVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    vehicle_type: "",
    vehicle_number: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendOtp = async () => {
    if (!formData.mobile) {
      alert("Enter mobile number");
      return;
    }

    const mobile = formData.mobile.replace(/\D/g, ""); // clean number

    const res = await fetch("http://localhost:5000/send-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ mobile: mobile }),
    });

    const data = await res.json();

    if (data.type === "success") {
      setShowOtpModal(true);
    } else {
      alert("OTP send failed");
    }
  };

  const verifyOtp = async () => {
    const mobile = formData.mobile.replace(/\D/g, "");

    const res = await fetch("http://localhost:5000/verify-otp", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        mobile: mobile,
        otp: otp,
      }),
    });

    const data = await res.json();

    if (data.type === "success") {
      setVerified(true);
      setShowOtpModal(false);
    } else {
      alert("Invalid OTP");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    // 🔍 1. Check email already exist che?
    const { data: existingUser } = await supabase
      .from("users")
      .select("*")
      .eq("email", formData.email)
      .single();

    if (existingUser) {
      alert("Email already registered");
      return;
    }

    // 🔍 2. Check mobile already exist che?
    const { data: existingMobile } = await supabase
      .from("users")
      .select("*")
      .eq("mobile", formData.mobile)
      .single();

    if (existingMobile) {
      alert("Mobile number already registered");
      return;
    }

    // 3. Now signup
    const { data, error } = await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
    });

    if (error) {
      alert(error.message);
      return;
    }

    const user = data.user;

    // 4. Insert
    await supabase.from("users").insert([
      {
        id: user.id,
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        role: role,
        vehicle_type: role === "driver" ? formData.vehicle_type : null,
        vehicle_number: role === "driver" ? formData.vehicle_number : null,
      },
    ]);

    alert("Signup Success");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200 p-4">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* LEFT SIDE */}
        <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-700 text-white p-10">
          <div>
            {/* Logo */}
            <div className="flex items-center gap-3 mb-10">
              <div className="w-10 rounded-lg overflow-hidden">
                <img src="/assets/image/logo.jpeg" alt="PRide Logo" />
              </div>
              <div>
                <h1 className="text-lg font-semibold">PRide</h1>
                <p className="text-xs text-purple-300 tracking-wider">
                  FAST & RELIABLE RIDES
                </p>
              </div>
            </div>

            {/* Heading */}
            <h2 className="text-3xl font-bricolage font-semibold leading-tight mb-3">
              One platform for <br />
              <span className="text-indigo-300">Users & Drivers</span>
            </h2>

            <p className="text-indigo-200 text-sm mb-6">
              Book rides or earn by driving — all in one smart mobility
              platform.
            </p>

            {/* USER + DRIVER */}
            <div className="space-y-3">
              <div className="bg-white/10 backdrop-blur p-3 rounded-lg border border-white/10 flex items-start gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaUser className="text-indigo-300 text-sm" />
                </div>
                <div>
                  <p className="font-medium text-sm">Users</p>
                  <p className="text-xs text-indigo-300">
                    Book rides & send packages easily.
                  </p>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur p-3 rounded-lg border border-white/10 flex items-start gap-3">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaCar className="text-indigo-300 text-sm" />
                </div>
                <div>
                  <p className="font-medium text-sm">Drivers</p>
                  <p className="text-xs text-indigo-300">
                    Accept rides & earn daily income.
                  </p>
                </div>
              </div>
            </div>

            {/* STEPS (SHORT) */}
            <div className="mt-6 space-y-3">
              {/* Step 1 */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur p-3 rounded-lg border border-white/10 hover:bg-white/20 transition">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaUserPlus className="text-indigo-300 text-sm" />
                </div>

                <div className="flex-1">
                  <p className="font-medium text-sm">Create Account</p>
                  <p className="text-xs text-indigo-300">
                    Sign up as User or Driver
                  </p>
                </div>

                <span className="text-indigo-400 text-xs font-bold">01</span>
              </div>

              {/* Step 2 */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur p-3 rounded-lg border border-white/10 hover:bg-white/20 transition">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaIdCard className="text-indigo-300 text-sm" />
                </div>

                <div className="flex-1">
                  <p className="font-medium text-sm">Setup Profile</p>
                  <p className="text-xs text-indigo-300">
                    Add details & vehicle
                  </p>
                </div>

                <span className="text-indigo-400 text-xs font-bold">02</span>
              </div>

              {/* Step 3 */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur p-3 rounded-lg border border-white/10 hover:bg-white/20 transition">
                <div className="bg-indigo-500/20 p-2 rounded-lg">
                  <FaRocket className="text-indigo-300 text-sm" />
                </div>

                <div className="flex-1">
                  <p className="font-medium text-sm">Start Using</p>
                  <p className="text-xs text-indigo-300">
                    Book rides or earn instantly
                  </p>
                </div>

                <span className="text-indigo-400 text-xs font-bold">03</span>
              </div>
            </div>
          </div>

          <p className="text-xs text-indigo-300 mt-4">
            © 2026 PRide - Smart Mobility
          </p>
        </div>

        {/* RIGHT SIDE (FORM) */}
        <div className="p-6 sm:p-10">
          {/* Mobile Logo */}
          <div className="flex md:hidden items-center gap-3 mb-6">
            <div className="w-10 rounded-lg overflow-hidden">
              <img src="/assets/image/logo.jpeg" alt="PRide Logo" />
            </div>
            <div>
              <h1 className="text-sm font-semibold">PRide</h1>
              <p className="text-[12px] text-indigo-500 tracking-wider">
                FAST & RELIABLE RIDES
              </p>
            </div>
          </div>

          <h2 className="font-bricolage text-3xl sm:text-4xl font-semibold text-gray-800 mb-1">
            Create account
          </h2>

          <p className="text-slate-400 text-sm mb-6">
            Get started for free. No credit card needed
          </p>

          <form onSubmit={handleSignup} className="space-y-4 min-h-[520px]">
            {/* Toggle */}
            <div className="w-full bg-gray-100 p-1 rounded-xl flex">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`w-1/2 py-2 rounded-lg text-sm font-bold ${
                  role === "user"
                    ? "bg-white shadow text-gray-800"
                    : "text-gray-500"
                }`}
              >
                User
              </button>

              <button
                type="button"
                onClick={() => setRole("driver")}
                className={`w-1/2 py-2 rounded-lg text-sm font-bold ${
                  role === "driver"
                    ? "bg-white shadow text-gray-800"
                    : "text-gray-500"
                }`}
              >
                Driver
              </button>
            </div>

            {/* Inputs */}
            <div
              className={`${
                role === "driver" ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""
              }`}
            >
              {/* Full Name */}
              <div className={`${role === "driver" ? "" : "mb-3"}`}>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                  FULL NAME
                </label>

                <div className="relative">
                  <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="name"
                    placeholder="Jane Doe"
                    className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                  EMAIL ADDRESS{" "}
                  <span className="text-slate-400 font-normal">(optional)</span>
                </label>

                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="email"
                    placeholder="you@example.com"
                    className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Phone */}
            <div class="flex gap-2">
              <div className="w-full">
                <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                  PHONE
                </label>

                <div className="relative">
                  <FaPhone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="mobile"
                    placeholder="+91 98765 43210"
                    className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                    onChange={handleChange}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={sendOtp}
                className="bg-indigo-500 text-white px-4 rounded-xl"
              >
                Send OTP
              </button>
              {verified && (
                <p className="text-green-500 text-xs mt-1">
                  ✅ Mobile Verified
                </p>
              )}

              {showOtpModal && (
                <div className="fixed inset-0 bg-black/40 flex justify-end z-50">
                  <div className="w-full md:w-1/2 h-full bg-white p-8 shadow-2xl">
                    <h2 className="text-2xl font-bold mb-4">Verify OTP</h2>

                    <p className="text-sm text-gray-500 mb-6">
                      Enter OTP sent to {formData.mobile}
                    </p>

                    <input
                      type="text"
                      placeholder="Enter OTP"
                      className="w-full p-3 border rounded-xl mb-4"
                      onChange={(e) => setOtp(e.target.value)}
                    />

                    <button
                      onClick={verifyOtp}
                      className="w-full bg-indigo-600 text-white py-3 rounded-xl"
                    >
                      Verify OTP
                    </button>

                    <button
                      onClick={() => setShowOtpModal(false)}
                      className="mt-4 text-sm text-gray-400"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                PASSWORD
              </label>

              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={show ? "text" : "password"}
                  name="password"
                  placeholder="Min. 8 characters"
                  className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500"
                >
                  {show ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Driver Fields */}
            {role === "driver" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select
                  name="vehicle_type"
                  className="w-full p-3 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Vehicle</option>
                  <option value="bike">Bike</option>
                  <option value="auto">Auto</option>
                  <option value="mini_truck">Mini Truck</option>
                </select>

                <div className="relative">
                  <FaCar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="vehicle_number"
                    placeholder="Vehicle Number"
                    className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            )}

            {/* Checkbox */}
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <input type="checkbox" className="accent-indigo-500" />
              <span>
                I agree to{" "}
                <span className="text-indigo-600 font-medium">
                  Terms of Service
                </span>{" "}
                and{" "}
                <span className="text-indigo-600 font-medium">
                  Privacy Policy
                </span>
              </span>
            </div>

            {/* Button */}
            <button className="w-full bg-gradient-to-r from-purple-600 to-indigo-500 text-white py-3 rounded-xl font-medium shadow-md hover:opacity-90">
              Create Account
            </button>

            <p className="text-center text-xs text-gray-400">
              Already have an account?{" "}
              <Link
                to={"/"}
                className="text-indigo-600 cursor-pointer hover:underline font-semibold ml-1"
              >
                Login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
