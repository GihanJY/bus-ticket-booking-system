import api from './api';

const adminService = {
  // ========================================
  // USER MANAGEMENT
  // ========================================

  // Get all users with filters
  getAllUsers: async (params = {}) => {
    try {
      const response = await api.get('/users', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get user by ID
  getUserById: async (id) => {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new user
  createUser: async (userData) => {
    try {
      const response = await api.post('/users', userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update user
  updateUser: async (id, userData) => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete user
  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/users/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ========================================
  // ROUTE MANAGEMENT
  // ========================================

  // Get all routes with pagination
  getAllRoutes: async (params = {}) => {
    try {
      const response = await api.get('/routes', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new route
  createRoute: async (routeData) => {
    try {
      const response = await api.post('/routes', routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update route
  updateRoute: async (id, routeData) => {
    try {
      const response = await api.put(`/routes/${id}`, routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete route
  deleteRoute: async (id) => {
    try {
      const response = await api.delete(`/routes/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ========================================
  // SCHEDULE MANAGEMENT
  // ========================================

  // Get all schedules with filters
  getAllSchedules: async (params = {}) => {
    try {
      const response = await api.get('/schedules', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new schedule
  createSchedule: async (scheduleData) => {
    try {
      const response = await api.post('/schedules', scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update schedule
  updateSchedule: async (id, scheduleData) => {
    try {
      const response = await api.put(`/schedules/${id}`, scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete schedule
  deleteSchedule: async (id) => {
    try {
      const response = await api.delete(`/schedules/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ========================================
  // BOOKING MANAGEMENT
  // ========================================

  // Get all bookings with filters
  getAllBookings: async (params = {}) => {
    try {
      const response = await api.get('/bookings', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Cancel booking (admin)
  cancelBooking: async (id) => {
    try {
      const response = await api.put(`/bookings/${id}/admin-cancel`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update payment status (admin)
  updatePaymentStatus: async (id, paymentStatus) => {
    try {
      const response = await api.put(`/bookings/${id}/admin-payment`, {
        payment_status: paymentStatus
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // ========================================
  // STATISTICS & ANALYTICS
  // ========================================

  // Get dashboard statistics
  getDashboardStats: async () => {
    try {
      // This endpoint would need to be implemented on backend
      // For now, returning placeholder
      const [users, routes, schedules, bookings] = await Promise.all([
        api.get('/users', { params: { limit: 1 } }),
        api.get('/routes', { params: { limit: 1 } }),
        api.get('/schedules', { params: { limit: 1 } }),
        api.get('/bookings', { params: { limit: 1 } })
      ]);

      return {
        totalUsers: users.data.pagination?.total || 0,
        totalRoutes: routes.data.pagination?.total || 0,
        totalSchedules: schedules.data.pagination?.total || 0,
        totalBookings: bookings.data.pagination?.total || 0
      };
    } catch (error) {
      throw error;
    }
  }
};

export default adminService;