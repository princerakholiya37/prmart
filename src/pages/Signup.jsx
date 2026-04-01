import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaRegUser,
  FaCar,
  FaUserPlus,
  FaIdCard,
  FaRocket,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import { MdOutlineEmail } from "react-icons/md";
import { CiPhone, CiLock  } from "react-icons/ci";
import { IoCarSportOutline } from "react-icons/io5";

export default function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [show, setShow] = useState(false);

  const [otp, setOtp] = useState("");
  const [verified, setVerified] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otpArray, setOtpArray] = useState(new Array(6).fill(""));

  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleOtpChange = (e, index) => {
    const value = e.target.value.replace(/[^0-9]/g, "");

    const newOtp = [...otpArray];

    // allow empty (delete)
    newOtp[index] = value || "";
    setOtpArray(newOtp);

    // move to next input
    if (index < 5) {
      e.target.nextSibling.focus();
    }
  };

  const handleOtpBackspace = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otpArray];

      // if current box empty → go back
      if (!otpArray[index] && index > 0) {
        e.target.previousSibling.focus();
      }

      // clear current
      newOtp[index] = "";
      setOtpArray(newOtp);
    }
  };

  const resetOtp = () => {
    setOtpArray(new Array(6).fill(""));
  };

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    mobile: "",
    vehicle_type: "",
    vehicle_number: "",
  });

  useEffect(() => {
    let interval;

    if (showOtpScreen && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    if (timer === 0) {
      setCanResend(true);
    }

    return () => clearInterval(interval);
  }, [timer, showOtpScreen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendOtp = async () => {
    const res = await fetch("http://localhost:5000/api/auth/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: formData.email }),
    });

    const data = await res.json();

    if (data.success) {
      resetOtp();
      setShowOtpScreen(true);
      setTimer(30);
      setCanResend(false);
    } else {
      alert(data.message);
    }
  };

  const verifyOtp = async () => {
    const res = await fetch("http://localhost:5000/api/auth/verify-signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        otp: otpArray.join(""),
        role,
      }),
    });

    const data = await res.json();

    if (data.success) {
      setVerified(true);
      resetOtp();
      setShowOtpScreen(false);
      alert("Email verified successfully");
    } else {
      alert(data.message);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!verified) {
      alert("Please verify your email first");
      return;
    }

    // validation
    if (!formData.name || !formData.email || !formData.password) {
      alert("Please fill all required fields");
      return;
    }

    if (!formData.password) {
      alert("Password is required");
      return;
    }

    if (formData.password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    const mobileRegex = /^[6-9]\d{9}$/;

    if (!formData.mobile) {
      alert("Mobile number is required");
      return;
    }

    if (!mobileRegex.test(formData.mobile)) {
      alert("Enter valid 10-digit mobile number starting with 6-9");
      return;
    }

    if (!acceptedTerms) {
      alert("Please accept Terms & Conditions");
      return;
    }

    if (
      role === "driver" &&
      (!formData.vehicle_type || !formData.vehicle_number)
    ) {
      alert("Driver details required");
      return;
    }

    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...formData,
        role,
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Account created successfully");
      navigate("/login");
    } else {
      alert(data.message);
    }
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

          <div className={showOtpScreen ? "hidden" : "block"}>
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
                  role === "driver"
                    ? "grid grid-cols-1 md:grid-cols-2 gap-4"
                    : ""
                }`}
              >
                {/* Full Name */}
                <div className={`${role === "driver" ? "" : "mb-3"}`}>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                    FULL NAME
                  </label>

                  <div className="relative">
                    <FaRegUser className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400" />
                    <input
                      name="name"
                      placeholder="Jane Doe"
                      className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                    PHONE
                  </label>

                  <div className="relative">
                    <CiPhone  className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
                    <input
                      name="mobile"
                      maxLength="10"
                      pattern="[6-9]{1}[0-9]{9}"
                      placeholder="+91 98765 43210"
                      className="w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50"
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </div>

              <div class="flex gap-2">
                {/* Email */}
                <div className="w-full">
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                    EMAIL ADDRESS
                  </label>

                  <div className="flex gap-2 items-center">
                    <div className="w-full relative">
                      <MdOutlineEmail className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
                      <input
                        name="email"
                        placeholder="you@example.com"
                        disabled={verified}
                        className={`w-full p-3 pl-10 border border-gray-200 rounded-xl focus:ring-1 focus:ring-indigo-400 focus:outline-indigo-400 bg-slate-50 ${
                          verified ? "bg-gray-100 cursor-not-allowed" : ""
                        }`}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>
                {!verified ? (
                  <button
                    type="button"
                    onClick={sendOtp}
                    className="bg-indigo-500 text-white px-4 rounded-xl"
                  >
                    Send OTP
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-green-100 text-green-600 px-3 py-2 rounded-xl">
                    Verified
                  </div>
                )}
              </div>

              {/* Password */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1 tracking-wider">
                  PASSWORD
                </label>

                <div className="relative">
                  <CiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
                  <input
                    type={show ? "text" : "password"}
                    name="password"
                    placeholder="Min. 6 characters"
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
                    <IoCarSportOutline className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 text-[20px]" />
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
                <input
                  type="checkbox"
                  className="accent-indigo-500"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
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

          <div className={showOtpScreen ? "block" : "hidden"}>
            <div className="flex flex-col justify-center h-full md:px-6">
              <h2 className="font-bricolage text-2xl font-bold mb-2 text-gray-800">
                Verify OTP
              </h2>

              <p className="text-gray-500 mb-6 text-sm">
                Enter the 6-digit code sent to <br />
                <span className="font-semibold text-indigo-600">
                  {formData.email}
                </span>
              </p>

              {/* OTP BOXES */}
              <div className="flex lg:justify-between justify-center gap-2 mb-6 flex-wrap">
                {[...Array(6)].map((_, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength="1"
                    value={otpArray[index]}
                    className="w-12 h-12 md:w-14 md:h-14 text-center text-xl font-semibold border border-gray-300 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:outline-1 outline-indigo-400"
                    onChange={(e) => handleOtpChange(e, index)}
                    onKeyDown={(e) => handleOtpBackspace(e, index)}
                  />
                ))}
              </div>

              {/* VERIFY BUTTON */}
              <button
                onClick={verifyOtp}
                className="bg-gradient-to-r from-purple-600 to-indigo-500 text-white py-3 rounded-xl font-semibold shadow-md hover:opacity-90 transition"
              >
                Verify OTP
              </button>

              {/* RESEND */}
              <p className="text-sm text-gray-400 text-center mt-4">
                Didn’t receive code?{" "}
                {canResend ? (
                  <span
                    onClick={sendOtp}
                    className="text-indigo-600 font-medium cursor-pointer"
                  >
                    Resend
                  </span>
                ) : (
                  <span className="text-gray-400">Resend in {timer}s</span>
                )}
              </p>

              {/* BACK BUTTON */}
              <button
                onClick={() => setShowOtpScreen(false)}
                className="mt-4 text-sm text-gray-400 hover:text-gray-600"
              >
                Back to form
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
