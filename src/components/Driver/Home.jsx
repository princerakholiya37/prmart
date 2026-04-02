import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUserCircle,
  FaBell,
  FaToggleOn,
  FaToggleOff,
  FaMapMarkerAlt,
  FaLocationArrow,
  FaCheck,
  FaTimes,
  FaWallet,
} from "react-icons/fa";

export default function DriverHome() {
  const [online, setOnline] = useState(false);
  const [profile, setProfile] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [statusInitialized, setStatusInitialized] = useState(false);
  const [rideRequests, setRideRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestMessage, setRequestMessage] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [notificationSupported, setNotificationSupported] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState("default");
  const [acceptingRideId, setAcceptingRideId] = useState(null);
  const prevRequestIdsRef = useRef(new Set());
  const ignoredRequestIdsRef = useRef(new Set());

  const saveIgnoredRequestIds = (ids) => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("ignoredRideRequests", JSON.stringify([...ids]));
    } catch (err) {
      console.error("Unable to save ignored requests", err);
    }
  };

  const loadIgnoredRequestIds = () => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem("ignoredRideRequests");
      if (stored) {
        const parsed = JSON.parse(stored);
        ignoredRequestIdsRef.current = new Set(Array.isArray(parsed) ? parsed : []);
      }
    } catch (err) {
      console.error("Unable to load ignored requests", err);
    }
  };

  const addIgnoredRequestId = (id) => {
    ignoredRequestIdsRef.current.add(id);
    saveIgnoredRequestIds(ignoredRequestIdsRef.current);
  };
  const navigate = useNavigate();

  useEffect(() => {
    loadIgnoredRequestIds();
    const stored = sessionStorage.getItem("prideUser");
    if (!stored) {
      navigate("/");
      return;
    }

    const currentUser = JSON.parse(stored);
    if (currentUser.role !== "driver") {
      navigate("/");
      return;
    }

    setProfile(currentUser);

    const loadProfile = async () => {
      try {
        const res = await fetch(
          `${process.env.REACT_APP_API_URL}/api/auth/profile?email=${encodeURIComponent(currentUser.email)}&role=driver`,
        );
        const data = await res.json();
        if (data.success && data.user) {
          setProfile(data.user);
          const isOnline = data.user?.is_online === true;
          setOnline(isOnline);
        }
        setStatusInitialized(true);
      } catch (err) {
        console.error("Driver profile fetch failed", err);
      }
    };

    loadProfile();
  }, [navigate]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("Notification" in window)) return;

    setNotificationSupported(true);
    if (Notification.permission === "default") {
      Notification.requestPermission().then((permission) => {
        setNotificationPermission(permission);
      });
    } else {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const playNotificationSound = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext();
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      oscillator.type = "triangle";
      oscillator.frequency.value = 620;
      oscillator.connect(gain);
      gain.connect(audioCtx.destination);
      gain.gain.value = 0.15;
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 250);
    } catch (err) {
      console.error("Sound play failed", err);
    }
  };

  const notifyDriver = (ride) => {
    const title = "New ride request";
    const body = `${ride.pickup} → ${ride.drop} • ₹${ride.fare}`;

    if (notificationSupported && notificationPermission === "granted") {
      new Notification(title, { body, icon: "/favicon.ico" });
    }

    setAlertMessage(`New ride request: ${ride.pickup} → ${ride.drop} for ₹${ride.fare}`);
    playNotificationSound();
  };

  const notifyNewRequests = (requests) => {
    const currentIds = new Set((requests || []).map((req) => req.id));
    const prevIds = prevRequestIdsRef.current;
    const newIds = [...currentIds].filter((id) => !prevIds.has(id));
    if (newIds.length > 0 && requests.length > 0) {
      const newRequest = requests.find((req) => newIds.includes(req.id));
      if (newRequest) {
        notifyDriver(newRequest);
      }
    }
    prevRequestIdsRef.current = currentIds;
  };

  const updateDriverStatus = async (status) => {
    if (!profile?.email) return;

    try {
      await fetch(`${process.env.REACT_APP_API_URL}/api/auth/driver-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: profile.email, is_online: status }),
      });
    } catch (err) {
      console.error("Unable to update driver status", err);
    }
  };

  const fetchRideRequests = async () => {
    if (!online) {
      setRideRequests([]);
      return;
    }

    setLoadingRequests(true);
    try {
      const emailQuery = profile?.email ? `&email=${encodeURIComponent(profile.email)}` : "";
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/ride-requests?role=driver${emailQuery}`);
      const data = await res.json();
      if (data.success) {
        setRideRequests((prev) => {
          const prevMap = new Map(prev.map((request) => [request.id, request]));
          const nextRequests = (data.requests || [])
            .filter((request) => !ignoredRequestIdsRef.current.has(request.id))
            .map((request) => {
              const existing = prevMap.get(request.id);
              return {
                ...request,
                timeLeft: existing?.timeLeft && existing.timeLeft > 0 ? existing.timeLeft : 15,
              };
            });
          return nextRequests;
        });
        notifyNewRequests((data.requests || []).filter((request) => !ignoredRequestIdsRef.current.has(request.id)));
      } else {
        setRideRequests([]);
      }
    } catch (err) {
      console.error("Unable to load ride requests", err);
      setRideRequests([]);
    } finally {
      setLoadingRequests(false);
    }
  };

  const acceptRide = async (id) => {
    if (!profile?.email) return;
    setAcceptingRideId(id);
    setRequestMessage("");

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/api/auth/ride-request/${id}/accept`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: profile.email }),
      });
      const data = await res.json();
      if (data.success) {
        setRideRequests((prev) => prev.filter((request) => request.id !== id));
        setRequestMessage("Ride accepted successfully. Good job!");      setAlertMessage("");      } else {
        setRequestMessage(data.message || "Unable to accept ride.");
      }
    } catch (err) {
      console.error(err);
      setRequestMessage("Unable to accept ride. Please try again.");
    } finally {
      setAcceptingRideId(null);
    }
  };

  const rejectRide = (id) => {
    addIgnoredRequestId(id);
    setRideRequests((prev) => prev.filter((request) => request.id !== id));
  };

  useEffect(() => {
    if (!profile || !statusInitialized) return;
    updateDriverStatus(online);
  }, [online, profile, statusInitialized]);

  useEffect(() => {
    if (!profile || !statusInitialized || !online) return;

    fetchRideRequests();
    const interval = setInterval(fetchRideRequests, 12000);
    return () => clearInterval(interval);
  }, [online, profile, statusInitialized]);

  useEffect(() => {
    if (!rideRequests.length) return;

    const timer = setInterval(() => {
      setRideRequests((prev) => {
        return prev
          .map((request) => ({
            ...request,
            timeLeft: Math.max(0, (request.timeLeft || 15) - 1),
          }))
          .filter((request) => {
            if (request.timeLeft <= 0) {
              addIgnoredRequestId(request.id);
              return false;
            }
            return true;
          });
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [rideRequests.length]);

  return (
    <div className="min-h-screen font-dmsans bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 pb-24">

      {/* HEADER */}
      <div className="bg-gradient-to-r from-purple-800 via-fuchsia-700 to-indigo-600 rounded-b-[3rem] shadow-2xl border border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr] items-center">
            <div>
              <p className="text-sm uppercase tracking-wider font-bricolage text-white/70">Driver dashboard</p>
              <h1 className="mt-3 text-3xl sm:text-4xl font-semibold text-white">
                {profile?.name || "Driver"}, ready to ride ?
              </h1>
              <p className="mt-3 max-w-2xl font-bricolage text-sm text-white/80">
                Manage your availability, accept rides, and keep earnings growing from one beautiful dashboard.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
                  {online ? "Online" : "Offline"}
                </span>
                <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
                  {online ? "Receiving requests" : "Not receiving requests"}
                </span>
              </div>
            </div>

            <div className="rounded-[2rem] bg-white/10 p-5 text-white shadow-inner border border-white/20 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wide font-bricolage font-medium text-white/70">Your profile</p>
                  <h2 className="mt-2 text-xl font-medium">{profile?.name || "Driver"}</h2>
                </div>
                <div className="grid h-14 w-14 place-items-center rounded-3xl bg-white text-purple-700 shadow-lg shadow-purple-900/20">
                  <FaUserCircle className="text-2xl" />
                </div>
              </div>
              <div className="mt-5 grid gap-3">
                <div className="rounded-3xl bg-white/10 p-4">
                  <p className="text-[12px] uppercase tracking-wider font-bricolage font-medium text-white/60">Notifications</p>
                  <p className="mt-2 text-sm font-semibold">3 new requests</p>
                </div>
                <button
                  onClick={() => setShowProfile(true)}
                  className="w-full rounded-3xl bg-white px-4 py-3 text-sm font-semibold text-purple-700 shadow-lg shadow-purple-500/20 hover:bg-purple-50 transition"
                >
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
                <p className="text-sm uppercase tracking-wide font-bricolage text-purple-500">Driver profile</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{profile?.name || "Driver"}</h2>
                <p className="text-sm font-bricolage text-slate-500">Role: {profile?.role || "driver"}</p>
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
                <p className="text-[11px] uppercase tracking-wide font-bricolage text-slate-500">Email</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.email || "-"}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] uppercase tracking-wide font-bricolage text-slate-500">Phone</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.mobile || "-"}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] uppercase tracking-wide font-bricolage text-slate-500">Vehicle</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.vehicle_type || "-"}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-[11px] uppercase tracking-wide font-bricolage text-slate-500">Number</p>
                <p className="mt-2 text-sm font-medium text-slate-900">{profile?.vehicle_number || "-"}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 🔥 ONLINE / OFFLINE TOGGLE */}
      <div className="px-4">
        <div className="bg-white/70 backdrop-blur rounded-3xl p-4 shadow-xl flex justify-between items-center">

          <div>
            <p className="text-sm font-semibold text-gray-700">
              Availability
            </p>
            <p className="text-xs text-gray-500">
              {online ? "Receiving ride requests" : "Not receiving requests"}
            </p>
          </div>

          <button
            onClick={() => setOnline(!online)}
            className="text-3xl text-indigo-600"
          >
            {online ? <FaToggleOn /> : <FaToggleOff />}
          </button>
        </div>
      </div>

      {/* 💰 EARNINGS CARD */}
      <div className="px-4 mt-4">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 rounded-3xl shadow-xl">
          <h2 className="text-sm opacity-80">Today Earnings</h2>
          <h1 className="text-2xl font-bold">₹850</h1>

          <div className="flex justify-between mt-3 text-xs">
            <span>Rides: 6</span>
            <span>Online: 5 hrs</span>
          </div>
        </div>
      </div>

      {alertMessage && (
        <div className="px-4 mt-4">
          <div className="rounded-3xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900 shadow-sm">
            <p className="text-sm font-semibold">New ride alert</p>
            <p className="mt-2 text-sm">{alertMessage}</p>
          </div>
        </div>
      )}

      {/* 🚨 RIDE REQUEST */}
      <div className="px-4 mt-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">
          Incoming Ride
        </h2>

        {requestMessage && (
          <div className="mb-3 rounded-2xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-800">
            {requestMessage}
          </div>
        )}

        {online ? (
          loadingRequests ? (
            <div className="bg-white/80 backdrop-blur p-4 rounded-3xl shadow-xl space-y-3 animate-pulse">
              <div className="h-4 w-1/3 rounded-full bg-slate-200" />
              <div className="h-4 w-1/2 rounded-full bg-slate-200" />
              <div className="h-4 w-2/3 rounded-full bg-slate-200" />
              <div className="h-10 rounded-2xl bg-slate-200" />
            </div>
          ) : rideRequests.length ? (
            <div className="space-y-3">
              {rideRequests.map((ride) => (
                <div key={ride.id} className="bg-white/80 backdrop-blur p-4 rounded-3xl shadow-xl space-y-3">
                  <div className="flex items-center justify-between text-sm text-slate-500 gap-3">
                    <span className="font-medium text-slate-900">{ride.user_name || "Guest"}</span>
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-700">
                      {ride.timeLeft || 0}s left
                    </span>
                    <span className="font-semibold text-indigo-600">₹{ride.fare}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FaMapMarkerAlt className="text-green-500" />
                    <span>{ride.pickup}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <FaLocationArrow className="text-red-500" />
                    <span>{ride.drop}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>{ride.distance_km} km · {ride.eta}</span>
                    <span className="uppercase tracking-[0.2em]">{ride.vehicle_type || "Vehicle"}</span>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => acceptRide(ride.id)}
                      disabled={acceptingRideId === ride.id}
                      className={`group relative flex flex-1 items-center justify-center overflow-hidden rounded-full py-3 text-sm font-semibold text-white transition ${acceptingRideId === ride.id ? "bg-slate-400 cursor-not-allowed" : "bg-gradient-to-r from-emerald-500 to-lime-500 hover:from-emerald-600 hover:to-lime-600"}`}
                    >
                      <span className="relative z-10">{acceptingRideId === ride.id ? "Accepting..." : "Accept"}</span>
                      <span className="absolute right-4 z-0 text-lg opacity-80 transition-transform duration-300 group-hover:translate-x-2">→</span>
                    </button>
                    <button
                      onClick={() => rejectRide(ride.id)}
                      className="group relative flex flex-1 items-center justify-center overflow-hidden rounded-full bg-gradient-to-r from-rose-500 to-red-500 py-3 text-sm font-semibold text-white hover:from-rose-600 hover:to-red-600 transition"
                    >
                      <span className="absolute left-4 z-0 text-lg opacity-80 transition-transform duration-300 group-hover:-translate-x-2">←</span>
                      <span className="relative z-10">Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white/80 backdrop-blur p-4 rounded-3xl shadow-xl text-sm text-slate-500">
              No ride requests available right now. Stay online to receive new requests.
            </div>
          )
        ) : (
          <div className="text-center text-sm text-gray-400 mt-4">
            Go Online to receive rides 🚗
          </div>
        )}
      </div>

      {/* 📊 STATS */}
      <div className="px-4 mt-4 grid grid-cols-2 gap-3">

        <div className="bg-white/80 backdrop-blur p-4 rounded-2xl shadow text-center">
          <FaWallet className="mx-auto text-indigo-500 text-xl mb-1" />
          <p className="text-xs text-gray-500">Total Earnings</p>
          <p className="text-sm font-bold text-indigo-600">₹12,500</p>
        </div>

        <div className="bg-white/80 backdrop-blur p-4 rounded-2xl shadow text-center">
          <FaMapMarkerAlt className="mx-auto text-indigo-500 text-xl mb-1" />
          <p className="text-xs text-gray-500">Completed Rides</p>
          <p className="text-sm font-bold text-indigo-600">120</p>
        </div>

      </div>

      {/* 📜 RECENT RIDES */}
      <div className="px-4 mt-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">
          Recent Rides
        </h2>

        <div className="space-y-3">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="bg-white/80 backdrop-blur p-3 rounded-2xl shadow flex justify-between items-center"
            >
              <div>
                <p className="text-xs font-medium">
                  Mall → Station
                </p>
                <p className="text-[10px] text-gray-400">
                  Today, 2:30 PM
                </p>
              </div>

              <p className="text-sm font-semibold text-green-600">
                ₹150
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 🔻 BOTTOM NAVBAR */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur shadow-md flex justify-around py-3 border-t">

        <button className="text-indigo-600 font-semibold border-t-2 border-indigo-600 px-2">
          Home
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          Earnings
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          History
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          Profile
        </button>
      </div>
    </div>
  );
}