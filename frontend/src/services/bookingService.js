import api from './api';

const bookingService = {
  // Get current user's bookings
  getUserBookings: async (params = {}) => {
    try {
      const response = await api.get('/bookings/my-bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get booking by ID (user's own booking)
  getBookingById: async (id) => {
    try {
      const response = await api.get(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new booking
  createBooking: async (bookingData) => {
    try {
      const response = await api.post('/bookings', bookingData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Cancel booking
  cancelBooking: async (id) => {
    try {
      const response = await api.put(`/bookings/${id}/cancel`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update payment status
  updatePaymentStatus: async (id, paymentStatus) => {
    try {
      const response = await api.put(`/bookings/${id}/payment`, {
        payment_status: paymentStatus
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get bookings with filters (filtered list of user's bookings)
  getFilteredBookings: async (params) => {
    try {
      // params can include: status, page, limit
      const response = await api.get('/bookings/my-bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default bookingService;