'use client';

import { routeService } from '../services/index';
import { Clock, DollarSign, Bus } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function PopularRoutes() {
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
      console.error('Error fetching routes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = (route) => {
    alert(`Booking initiated from ${route.origin} to ${route.destination}. Price: LKR ${route.base_price}`);
  };

  const formatDuration = (duration) => {
    const { hours, minutes = 0 } = duration;
    if (minutes === 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}`;
    }
    return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} min`;
  };

  const getBusType = (distance) => {
    const dist = parseFloat(distance);
    if (dist > 150) return 'Express';
    if (dist > 80) return 'Semi-Express';
    return 'Normal';
  };

  const getFrequency = (busType) => {
    switch (busType) {
      case 'Express': return 'Every 2 hours';
      case 'Semi-Express': return 'Every 1 hour';
      default: return 'Every 30 min';
    }
  };

  if (loading) {
    return (
      <section id="routes" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
              Popular Routes
            </h2>
            <p className="text-gray-600 text-lg">
              Choose from our most popular bus routes across Sri Lanka
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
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
              Popular Routes
            </h2>
            <p className="text-gray-600 text-lg">
              Choose from our most popular bus routes across Sri Lanka
            </p>
          </div>
          <div className="text-center">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">
              <p className="text-red-600 font-medium mb-4">Error loading routes: {error}</p>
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

  return (
    <section id="routes" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Popular Routes
          </h2>
          <p className="text-gray-600 text-lg">
            Choose from our most popular bus routes across Sri Lanka
          </p>
        </div>

        {routes.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-500 text-lg">No routes available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {routes.map((route) => {
              const busType = getBusType(route.distance);
              const frequency = getFrequency(busType);

              return (
                <div
                  key={route.id}
                  className="bg-white rounded-lg shadow-md p-6 card-hover cursor-pointer transition-all duration-200 hover:shadow-lg"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-xl text-gray-800">
                        {route.origin} → {route.destination}
                      </h3>
                    </div>
                  </div>
                  <div className='flex justify-between w-full mb-2'>
                    <p className="text-blue-600 font-semibold">{route.distance} km</p>
                    <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                      {busType}
                    </span>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-5 w-5 mr-2 text-blue-500" />
                      <span>{formatDuration(route.duration)} • {frequency}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Bus className="h-5 w-5 mr-2 text-green-500" />
                      <span>Daily: 5:00 AM - 10:00 PM</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                      <span className="font-bold text-lg text-gray-800">LKR {route.base_price}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleBooking(route)}
                    className="w-full bg-blue-600 text-white py-2.5 rounded-lg hover:bg-blue-700 transition font-semibold"
                  >
                    Book Now
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}