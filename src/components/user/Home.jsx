import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaLocationArrow,
  FaMotorcycle,
  FaTaxi,
  FaTruck,
  FaUserCircle,
} from "react-icons/fa";

export default function Home() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [vehicle, setVehicle] = useState("bike");
  const [showProfile, setShowProfile] = useState(false);
  const [profile, setProfile] = useState(null);
  const [rideQuote, setRideQuote] = useState(null);
  const [bookMessage, setBookMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = sessionStorage.getItem("prideUser");
    if (!stored) {
      navigate("/");
      return;
    }

    const currentUser = JSON.parse(stored);
    setProfile(currentUser);

    const loadProfile = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/api/auth/profile?email=${encodeURIComponent(currentUser.email)}`,
        );
        const data = await res.json();

        if (data.success && data.user) {
          setProfile(data.user);
        }
      } catch (err) {
        console.error("Profile fetch failed", err);
      }
    };

    loadProfile();
  }, [navigate]);

  const vehicleRates = {
    bike: 15,
    auto: 25,
    truck: 40,
  };

  const vehicleInfo = {
    bike: {
      label: "Bike",
      description: "Fast and affordable for short city trips.",
    },
    auto: {
      label: "Auto",
      description: "Great for quick medium-distance rides.",
    },
    truck: {
      label: "Mini Truck",
      description: "Best for larger luggage and heavier loads.",
    },
  };

  const handleFindRide = () => {
    if (!pickup.trim() || !drop.trim()) {
      alert("Please enter both pickup and drop locations.");
      return;
    }

    const distance = Math.max(2, Math.min(25, Math.round((pickup.trim().length + drop.trim().length) / 16)));
    const fare = vehicleRates[vehicle] ? Math.round(vehicleRates[vehicle] * distance) : 0;
    const eta = vehicle === "truck" ? "18 mins" : vehicle === "auto" ? "14 mins" : "10 mins";

    setRideQuote({
      pickup: pickup.trim(),
      drop: drop.trim(),
      vehicle,
      distance,
      fare,
      eta,
    });
    setBookMessage("");
  };

  const handleBookRide = async () => {
    if (!rideQuote) {
      alert("Please calculate the ride estimate first.");
      return;
    }

    try {
      setBookingLoading(true);
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/book-ride`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: profile?.email,
          pickup: rideQuote.pickup,
          drop: rideQuote.drop,
          vehicle: rideQuote.vehicle,
        }),
      });
      const data = await res.json();

      if (!data.success) {
        setBookMessage(data.message);
        return;
      }

      setBookMessage(`Ride requested. Notified ${data.driversNotified} online driver(s).`);
    } catch (err) {
      console.error(err);
      setBookMessage("Failed to book ride. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen font-dmsans bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 pb-24">

      {/* 🔝 HEADER */}
      <div className="bg-gradient-to-r from-purple-800 via-fuchsia-700 to-indigo-600 rounded-b-[3rem] shadow-2xl border border-white/20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.8fr_1fr] items-center">
            <div className="space-y-5">
              <span className="inline-flex items-center rounded-full bg-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white/90">
                Premium user
              </span>
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold text-white">
                  {profile?.name || ""}, ready to book?
                </h1>
                <p className="mt-3 max-w-2xl text-sm font-bricolage sm:text-base text-white/80">
                  Fastest routes, reliable drivers and smart prices — all in one place. Book your next trip in seconds.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-3xl bg-white/15 p-4 text-white backdrop-blur-xl border border-white/20">
                  <p className="text-[11px] uppercase tracking-wider font-bricolage font-medium text-white/70">Bookings</p>
                  <p className="mt-3 text-2xl font-semibold">128</p>
                </div>
                <div className="rounded-3xl bg-white/15 p-4 text-white backdrop-blur-xl border border-white/20">
                  <p className="text-[11px] uppercase tracking-wider font-bricolage font-medium text-white/70">Rewards</p>
                  <p className="mt-3 text-2xl font-semibold">₹1.2k</p>
                </div>
                <div className="rounded-3xl bg-white/15 p-4 text-white backdrop-blur-xl border border-white/20">
                  <p className="text-[11px] uppercase tracking-wider font-bricolage font-medium text-white/70">Wallet</p>
                  <p className="mt-3 text-2xl font-semibold">₹4.5k</p>
                </div>
              </div>
            </div>

            <div
              onClick={() => navigate("/profile")}
              className="group cursor-pointer rounded-[2rem] border border-white/20 bg-white/15 p-5 backdrop-blur-xl shadow-2xl transition hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide font-medium font-bricolage text-white/70">Profile</p>
                  <h2 className="text-xl font-medium text-white">{profile?.name || ""}</h2>
                  <p className="text-[11px] text-black font-medium font-bricolage mt-1">User member</p>
                </div>
                <div className="grid h-14 w-14 place-items-center rounded-3xl bg-white text-purple-700 shadow-inner shadow-purple-800/20">
                  <FaUserCircle className="text-2xl" />
                </div>
              </div>
              <div className="mt-5 space-y-3">
                <div className="rounded-3xl bg-white p-4 text-slate-900 shadow-sm">
                  <p className="text-[12px] font-medium uppercase tracking-wider font-bricolage text-slate-500">Notifications</p>
                  <p className="mt-2 text-sm font-semibold">3 new alerts</p>
                </div>
                <button className="w-full rounded-3xl bg-white px-4 py-3 text-sm font-semibold text-purple-700 shadow-lg shadow-purple-500/20 group-hover:bg-purple-50 transition">
                  View profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:p-0">
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setShowProfile(false)}
          />
          <div className="relative w-full max-w-lg rounded-[2rem] bg-white p-6 shadow-2xl border border-slate-200 z-10">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h6 className="text-sm uppercase tracking-wider font-semibold text-purple-400">User profile</h6>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{profile?.name || ""}</h2>
                <p className="text-sm font-bricolage text-slate-500">Premium member since 2024</p>
              </div>
              <button
                onClick={() => setShowProfile(false)}
                className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
              >
                Close
              </button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] font-bricolage uppercase tracking-wide font-medium text-slate-500">Email</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.email || "prince@example.com"}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] font-bricolage uppercase tracking-wide font-medium text-slate-500">Phone</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.mobile || "+91 98765 43210"}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] font-bricolage uppercase tracking-wide font-medium text-slate-500">Rides</p>
                <p className="mt-2 text-sm font-medium text-slate-900">412 completed</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] font-bricolage uppercase tracking-wide font-medium text-slate-500">Wallet</p>
                <p className="mt-2 text-sm font-medium text-slate-900">₹4,520</p>
              </div>
            </div>
            <div className="mt-6 rounded-[1.75rem] bg-purple-700 px-5 py-4 text-white shadow-lg">
              <p className="text-xs uppercase tracking-wider font-bricolage text-purple-200">Current status</p>
              <p className="mt-2 text-sm font-medium">Ready to book</p>
            </div>
          </div>
        </div>
      )}

      {/* HERO CARD */}
      <div className="px-4 -mt-10 md:-mt-2">
        <div className="bg-white/95 text-slate-900 p-6 rounded-[2rem] shadow-2xl border border-white/80 max-w-7xl mx-auto">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Quick Ride</h2>
              <p className="mt-2 text-sm text-slate-500 max-w-xl">
                Book the fastest ride with best available driver and lowest fare.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">
              <span>🔥</span> 20% OFF Today
            </div>
          </div>
        </div>
      </div>

      {/* 📍 LOCATION CARD */}
      <div className="p-4">
        <div className="bg-white/70 backdrop-blur-lg rounded-3xl shadow-xl p-4 space-y-4 border border-white/30">

          {/* Pickup */}
          <div className="flex items-center gap-3 border-b pb-3">
            <FaMapMarkerAlt className="text-green-500 text-lg" />
            <input
              type="text"
              placeholder="Enter pickup location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>

          {/* Drop */}
          <div className="flex items-center gap-3">
            <FaLocationArrow className="text-red-500 text-lg" />
            <input
              type="text"
              placeholder="Enter drop location"
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              className="w-full bg-transparent outline-none text-sm"
            />
          </div>

          {/* Button */}
          <button
            onClick={handleFindRide}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-500 text-white py-3 rounded-2xl font-semibold shadow-lg transition duration-300"
          >
            Find Ride
          </button>

          {rideQuote && (
            <div className="mt-4 rounded-3xl bg-indigo-50 p-4 border border-indigo-100 shadow-sm">
              <h3 className="text-sm font-semibold text-indigo-700">Ride estimate</h3>
              <p className="mt-3 text-sm text-slate-600">
                {rideQuote.pickup} → {rideQuote.drop}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-3 text-center">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">Vehicle</p>
                  <p className="mt-2 font-semibold text-slate-900 capitalize">{rideQuote.vehicle}</p>
                </div>
                <div className="rounded-2xl bg-white p-3 text-center">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">Fare</p>
                  <p className="mt-2 font-semibold text-slate-900">₹{rideQuote.fare}</p>
                </div>
                <div className="rounded-2xl bg-white p-3 text-center">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">ETA</p>
                  <p className="mt-2 font-semibold text-slate-900">{rideQuote.eta}</p>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                This request will only be sent to online {rideQuote.vehicle} drivers.
              </p>
            </div>
          )}

          {rideQuote && (
            <div className="mt-4 flex flex-col gap-3">
              <button
                onClick={handleBookRide}
                disabled={bookingLoading}
                className={`w-full rounded-2xl px-4 py-3 text-sm font-semibold text-white transition duration-300 ${bookingLoading ? "bg-slate-400 cursor-not-allowed" : "bg-purple-600 hover:bg-purple-700"}`}
              >
                {bookingLoading ? "Requesting ride..." : "Book Ride"}
              </button>
              {bookMessage && (
                <p className="text-sm text-slate-700">{bookMessage}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 🚗 VEHICLES */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">
          Choose Vehicle
        </h2>

        <div className="grid grid-cols-3 gap-3">

          {/* Bike */}
          <div
            onClick={() => setVehicle("bike")}
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300 ${vehicle === "bike" ? "bg-indigo-500 text-white shadow-xl scale-105" : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaMotorcycle className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Bike</p>
            <p className="mt-2 text-[10px] opacity-80">₹{vehicleRates.bike}/km</p>
            <p className="mt-1 text-[10px] text-slate-400">Fast city rides, best for one passenger.</p>
          </div>

          {/* Auto */}
          <div
            onClick={() => setVehicle("auto")}
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300 ${vehicle === "auto" ? "bg-indigo-500 text-white shadow-xl scale-105" : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaTaxi className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Auto</p>
            <p className="mt-2 text-[10px] opacity-80">₹{vehicleRates.auto}/km</p>
            <p className="mt-1 text-[10px] text-slate-400">Perfect for compact trips with a little extra space.</p>
          </div>

          {/* Truck */}
          <div
            onClick={() => setVehicle("truck")}
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300 ${vehicle === "truck" ? "bg-indigo-500 text-white shadow-xl scale-105" : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaTruck className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Mini Truck</p>
            <p className="mt-2 text-[10px] opacity-80">₹{vehicleRates.truck}/km</p>
            <p className="mt-1 text-[10px] text-slate-400">Best for bulky loads or moving items safely.</p>
          </div>

        </div>
      </div>

      {/* 📊 ESTIMATE CARD */}
      <div className="p-4">
        <div className="bg-indigo-50 rounded-3xl p-4 shadow-inner">
          <h3 className="text-sm font-semibold text-indigo-700 mb-2">
            Estimated Ride
          </h3>

          {rideQuote ? (
            <>
              <div className="flex justify-between text-xs text-gray-600">
                <span>Distance</span>
                <span>{rideQuote.distance} km</span>
              </div>

              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Time</span>
                <span>{rideQuote.eta}</span>
              </div>

              <div className="flex justify-between text-sm font-bold mt-3 text-indigo-700">
                <span>Price</span>
                <span>₹{rideQuote.fare}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between text-xs text-gray-600">
                <span>Distance</span>
                <span>-- km</span>
              </div>

              <div className="flex justify-between text-xs text-gray-600 mt-1">
                <span>Time</span>
                <span>--</span>
              </div>

              <div className="flex justify-between text-sm font-bold mt-3 text-indigo-700">
                <span>Price</span>
                <span>₹--</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 🕘 RECENT RIDES */}
      <div className="px-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3">
          Recent Rides
        </h2>

        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="bg-white/80 backdrop-blur p-3 rounded-2xl shadow flex justify-between items-center hover:shadow-lg transition"
            >
              <div>
                <p className="text-xs font-medium">
                  City → Station
                </p>
                <p className="text-[10px] text-gray-400">
                  12 Feb, 10:30 AM
                </p>
              </div>

              <p className="text-sm font-semibold text-indigo-600">
                ₹120
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 🔻 BOTTOM NAVBAR */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur shadow-md flex justify-around py-3 border-t">

        <button
          onClick={() => navigate("/user")}
          className="text-indigo-600 font-semibold border-t-2 border-indigo-600 px-2"
        >
          Home
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          History
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          Wallet
        </button>

        <button
          onClick={() => navigate("/profile")}
          className="text-gray-400 text-sm hover:text-indigo-500 transition"
        >
          Profile
        </button>
      </div>
    </div>
  );
}