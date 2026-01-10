"use client";
import { useState, useEffect } from 'react';
import AdminWrapper from '../../../components/AdminWrapper';
import { adminService } from '../../../services';

export default function BookingsAdmin() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

const fetchBookings = async () => {
  try {
    setLoading(true);
    const response = await adminService.getAllBookings();
    console.log("Bookings response:", response);

    setBookings(response.bookings || []);
    setError(null);
  } catch (err) {
    setError(err.error || 'Failed to fetch bookings');
  } finally {
    setLoading(false);
  }
};


  const handleSave = async (booking) => {
    try {
      // Only allow updating payment status
      if (booking.id) {
        await bookingService.updatePaymentStatus(booking.id, booking.payment_status);
      }
      await fetchBookings();
    } catch (err) {
      alert(err.error || 'Failed to update booking');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    try {
      await bookingService.cancelBooking(id);
      await fetchBookings();
    } catch (err) {
      alert(err.error || 'Failed to cancel booking');
      throw err;
    }
  };

  const renderForm = (item, setItem) => (
    <>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Booking Reference</label>
        <input
          type="text"
          value={item.booking_reference || 'Auto-generated'}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Route</label>
        <input
          type="text"
          value={item.origin && item.destination ? `${item.origin} → ${item.destination}` : 'N/A'}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Departure Time</label>
        <input
          type="text"
          value={item.departure_time ? new Date(item.departure_time).toLocaleString() : 'N/A'}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Number of Seats</label>
        <input
          type="number"
          value={item.number_of_seats || ''}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Total Price (LKR)</label>
        <input
          type="text"
          value={item.total_price || ''}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Booking Status</label>
        <input
          type="text"
          value={item.booking_status || ''}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-slate-50"
          disabled
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Payment Status</label>
        <select
          value={item.payment_status || 'pending'}
          onChange={(e) => setItem({ ...item, payment_status: e.target.value })}
          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>
    </>
  );

  return (
    <AdminWrapper
      title="Bookings"
      data={bookings}
      columns={['ID', 'Booking_Reference', 'Origin', 'Destination', 'Number_of_Seats', 'Total_Price', 'Payment_Status']}
      renderForm={renderForm}
      onSave={handleSave}
      onDelete={handleDelete}
      loading={loading}
      error={error}
    />
  );
}