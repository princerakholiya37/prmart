import { useState } from "react";
import {
  FaUserCircle,
  FaBell,
  FaToggleOn,
  FaToggleOff,
  FaMapMarkerAlt,
  FaLocationArrow,
  FaPhone,
  FaCheck,
  FaTimes,
  FaWallet,
} from "react-icons/fa";

export default function DriverHome() {
  const [online, setOnline] = useState(true);

  return (
    <div className="min-h-screen font-[Poppins] bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 pb-24">

      {/* 🔝 HEADER */}
      <div className="flex justify-between items-center p-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Hello, Driver 👋
          </h1>
          <p className="text-xs text-gray-500">
            {online ? "You are Online 🟢" : "You are Offline 🔴"}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <FaBell className="text-gray-600 text-lg cursor-pointer hover:scale-110 transition" />
          <FaUserCircle className="text-2xl text-indigo-600 cursor-pointer hover:scale-110 transition" />
        </div>
      </div>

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

      {/* 🚨 RIDE REQUEST */}
      <div className="px-4 mt-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-2">
          Incoming Ride
        </h2>

        {online ? (
          <div className="bg-white/80 backdrop-blur p-4 rounded-3xl shadow-xl space-y-3 animate-pulse">

            <div className="flex items-center gap-2 text-sm">
              <FaMapMarkerAlt className="text-green-500" />
              <span>City Mall</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <FaLocationArrow className="text-red-500" />
              <span>Railway Station</span>
            </div>

            <div className="flex justify-between text-sm font-semibold">
              <span>5 km</span>
              <span className="text-indigo-600">₹120</span>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button className="flex-1 bg-green-500 text-white py-2 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition">
                <FaCheck /> Accept
              </button>

              <button className="flex-1 bg-red-500 text-white py-2 rounded-xl flex items-center justify-center gap-2 hover:scale-105 transition">
                <FaTimes /> Reject
              </button>
            </div>
          </div>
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