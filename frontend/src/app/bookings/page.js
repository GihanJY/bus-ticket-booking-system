"use client";

import { useState, useEffect } from "react";
import { bookingService } from "../../services/index";
import Navbar from "../../components/Navbar";
import Chatbot from "../../components/Chatbot";
import Footer from "../../components/Footer";
import { Ticket, Calendar, MapPin, Clock, ChevronRight, AlertCircle } from "lucide-react";

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const fetchMyBookings = async () => {
    try {
      setLoading(true);
      const response = await bookingService.getUserBookings();
      // Adjusting based on common API response patterns
      setBookings(response.bookings || response || []);
    } catch (err) {
      setError(err.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
      case 'paid':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <main className="max-w-4xl mx-auto pt-32 pb-12 px-4 sm:px-6">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Bookings</h1>
          <p className="text-slate-500 mt-2 text-lg">
            Manage your bus reservations and view travel history.
          </p>
        </div>

        {loading ? (
          /* Skeleton Loader */
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-white rounded-2xl animate-pulse shadow-sm border border-slate-100" />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 bg-red-50 rounded-2xl border border-red-100">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-800 font-medium">{error}</p>
            <button onClick={fetchMyBookings} className="mt-4 text-blue-600 font-bold hover:underline">
              Try Again
            </button>
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <Ticket className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-800">No bookings found</h3>
            <p className="text-slate-500 mb-6">You haven't made any bus reservations yet.</p>
            <a href="/routes" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100">
              Browse Routes
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div 
                key={booking.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow group"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 p-2 rounded-lg">
                        <Ticket className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Ticket ID</span>
                        <p className="font-bold text-slate-900 leading-none">#CB-{booking.id.toString().padStart(5, '0')}</p>
                      </div>
                    </div>
                    
                    <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${getStatusColor(booking.status)}`}>
                      {booking.status?.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Route Info */}
                    <div className="md:col-span-2 flex items-center justify-between bg-slate-50 p-4 rounded-xl">
                      <div className="text-center md:text-left">
                        <p className="text-xs text-slate-400 font-bold uppercase">From</p>
                        <p className="font-bold text-slate-800 text-lg">{booking.origin || booking.schedule?.route?.origin}</p>
                      </div>
                      
                      <div className="flex flex-col items-center px-4">
                        <div className="h-[2px] w-12 md:w-20 bg-slate-200 relative">
                           <ChevronRight className="absolute -right-2 -top-2 h-4 w-4 text-slate-300" />
                        </div>
                      </div>

                      <div className="text-center md:text-right">
                        <p className="text-xs text-slate-400 font-bold uppercase">To</p>
                        <p className="font-bold text-slate-800 text-lg">{booking.destination || booking.schedule?.route?.destination}</p>
                      </div>
                    </div>

                    {/* Meta Info */}
                    <div className="space-y-3">
                      <div className="flex items-center text-sm text-slate-600">
                        <Calendar className="h-4 w-4 mr-2 text-slate-400" />
                        <span className="font-medium">{new Date(booking.travel_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <Clock className="h-4 w-4 mr-2 text-slate-400" />
                        <span className="font-medium">{booking.departure_time || '08:30 AM'}</span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600">
                        <MapPin className="h-4 w-4 mr-2 text-slate-400" />
                        <span className="font-medium">Seat: {booking.seat_number}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 px-6 py-3 flex justify-between items-center border-t border-slate-100">
                   <div className="text-slate-500 text-xs">
                     Booked on: {new Date(booking.created_at).toLocaleDateString()}
                   </div>
                   <div className="font-bold text-slate-900">
                     LKR {booking.amount || booking.total_price}
                   </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Chatbot />
      <Footer />
    </div>
  );
}