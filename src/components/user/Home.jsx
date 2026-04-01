import { useState } from "react";
import {
  FaMapMarkerAlt,
  FaLocationArrow,
  FaMotorcycle,
  FaTaxi,
  FaTruck,
  FaUserCircle,
  FaBell,
} from "react-icons/fa";

export default function Home() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [vehicle, setVehicle] = useState("bike");

  return (
    <div className="min-h-screen font-[Poppins] bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 pb-24">

      {/* 🔝 HEADER */}
      <div className="flex justify-between items-center p-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            Hello, Prince 👋
          </h1>
          <p className="text-xs text-gray-500">
            Book your ride instantly
          </p>
        </div>

        <div className="flex items-center gap-4">
          <FaBell className="text-gray-600 text-lg cursor-pointer hover:scale-110 transition" />
          <FaUserCircle className="text-2xl text-indigo-600 cursor-pointer hover:scale-110 transition" />
        </div>
      </div>

      {/* 🚀 HERO CARD */}
      <div className="px-4">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-5 rounded-3xl shadow-xl">
          <h2 className="text-lg font-semibold">Quick Ride 🚀</h2>
          <p className="text-xs opacity-80">
            Book fastest ride in seconds
          </p>

          <div className="mt-3 text-xs bg-white/20 inline-block px-3 py-1 rounded-full">
            🔥 20% OFF Today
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
          <button className="w-full bg-gradient-to-r from-purple-600 to-indigo-500 text-white py-3 rounded-2xl font-semibold shadow-lg hover:scale-105 transition duration-300">
            Find Ride
          </button>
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
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300
            ${vehicle === "bike"
              ? "bg-indigo-500 text-white shadow-xl scale-105"
              : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaMotorcycle className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Bike</p>
            <p className="text-[10px] opacity-80">₹50</p>
          </div>

          {/* Auto */}
          <div
            onClick={() => setVehicle("auto")}
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300
            ${vehicle === "auto"
              ? "bg-indigo-500 text-white shadow-xl scale-105"
              : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaTaxi className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Auto</p>
            <p className="text-[10px] opacity-80">₹80</p>
          </div>

          {/* Truck */}
          <div
            onClick={() => setVehicle("truck")}
            className={`p-3 rounded-2xl text-center cursor-pointer transition duration-300
            ${vehicle === "truck"
              ? "bg-indigo-500 text-white shadow-xl scale-105"
              : "bg-white/80 backdrop-blur hover:shadow-lg"}`}
          >
            <FaTruck className="mx-auto text-xl mb-1" />
            <p className="text-xs font-medium">Mini Truck</p>
            <p className="text-[10px] opacity-80">₹120</p>
          </div>

        </div>
      </div>

      {/* 📊 ESTIMATE CARD */}
      <div className="p-4">
        <div className="bg-indigo-50 rounded-3xl p-4 shadow-inner">
          <h3 className="text-sm font-semibold text-indigo-700 mb-2">
            Estimated Ride
          </h3>

          <div className="flex justify-between text-xs text-gray-600">
            <span>Distance</span>
            <span>5 km</span>
          </div>

          <div className="flex justify-between text-xs text-gray-600 mt-1">
            <span>Time</span>
            <span>15 mins</span>
          </div>

          <div className="flex justify-between text-sm font-bold mt-3 text-indigo-700">
            <span>Price</span>
            <span>₹100</span>
          </div>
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

        <button className="text-indigo-600 font-semibold border-t-2 border-indigo-600 px-2">
          Home
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          History
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          Wallet
        </button>

        <button className="text-gray-400 text-sm hover:text-indigo-500 transition">
          Profile
        </button>
      </div>
    </div>
  );
}