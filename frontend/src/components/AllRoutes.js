"use client";

import { routeService } from "../services/index";
import ChatBot from "../components/Chatbot";
import { Clock, Bus } from "lucide-react";
import { useState, useEffect } from "react";

export default function AllRoutes() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      setLoading(true);
      const response = await routeService.getAllRoutes();
      console.log("Routes: ", response);
      setRoutes(response);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching routes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = (route) => {
    alert(
      `Booking initiated from ${route.origin} to ${route.destination}. Price: LKR ${route.base_price}`
    );
  };

  const formatDuration = (duration) => {
    const { hours, minutes = 0 } = duration;
    if (minutes === 0) {
      return `${hours} hour${hours > 1 ? "s" : ""}`;
    }
    return `${hours} hour${hours > 1 ? "s" : ""} ${minutes} min`;
  };

  const getBusType = (distance) => {
    const dist = parseFloat(distance);
    if (dist > 150) return "Express";
    if (dist > 80) return "Semi-Express";
    return "Normal";
  };

  const getFrequency = (busType) => {
    switch (busType) {
      case "Express":
        return "Every 2 hours";
      case "Semi-Express":
        return "Every 1 hour";
      default:
        return "Every 30 min";
    }
  };

  if (loading) {
    return (
      <section id="routes" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              All Bus Routes
            </h2>
            <p className="text-gray-600 text-lg">
              Choose from our most popular bus routes across Sri Lanka
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-md p-6 animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
                <div className="space-y-3 mb-4">
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="routes" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              All Bus Routes
            </h2>
            <p className="text-gray-600 text-lg">
              Choose from our most popular bus routes across Sri Lanka
            </p>
          </div>
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">
              <p className="text-red-600 font-medium mb-4">
                Error loading routes: {error}
              </p>
              <button
                onClick={fetchRoutes}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ... keep imports and logic (useEffect, handlers, etc.) the same

  return (
    <section id="routes" className="py-16 bg-gray-50">
      <ChatBot />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {" "}
        {/* Reduced max-width for better list focus */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            All Bus Routes
          </h2>
          <p className="text-gray-600 text-lg">
            Choose from our most popular bus routes across Sri Lanka
          </p>
        </div>
        {routes.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">
              No routes available at the moment.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {routes.map((route) => {
              const busType = getBusType(route.distance);
              const frequency = getFrequency(busType);

              return (
                <div
                  key={route.id}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 transition-all duration-200 hover:shadow-md hover:border-blue-200 group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    {/* Left Section: Route Info */}
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-bold text-xl text-gray-800">
                          {route.origin}
                          <span className="mx-2 text-gray-400">→</span>
                          {route.destination}
                        </h3>
                        <span className="bg-blue-100 text-blue-600 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide">
                          {busType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Clock className="h-4 w-4 mr-1.5 text-blue-500" />
                          <span>
                            {formatDuration(route.duration)} • {frequency}
                          </span>
                        </div>
                        <div className="flex items-center">
                          <Bus className="h-4 w-4 mr-1.5 text-green-500" />
                          <span>Daily: 5:00 AM - 10:00 PM</span>
                        </div>
                        <div className="flex items-center font-medium text-blue-600">
                          <span>{route.distance} km total</span>
                        </div>
                      </div>
                    </div>

                    {/* Right Section: Price & Action */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-8">
                      <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase font-bold">
                          Price per seat
                        </p>
                        <p className="text-2xl font-black text-gray-900">
                          <span className="text-sm font-normal text-gray-500 mr-1">
                            LKR
                          </span>
                          {route.base_price}
                        </p>
                      </div>
                      <button
                        onClick={() => handleBooking(route)}
                        className="bg-blue-600 text-white px-8 py-2.5 rounded-lg hover:bg-blue-700 transition font-bold shadow-lg shadow-blue-100 group-hover:scale-105 active:scale-95"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
