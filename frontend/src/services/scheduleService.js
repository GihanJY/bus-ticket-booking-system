import api from './api';

const scheduleService = {
  // Get all schedules with optional filters
  getAllSchedules: async (params = {}) => {
    try {
      const response = await api.get('/schedules', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search schedules with filters
  searchSchedules: async (params) => {
    try {
      // params can include: route_id, date, status, origin, destination, page, limit
      const response = await api.get('/schedules', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get active schedules for a specific date
  getActiveSchedulesByDate: async (date) => {
    try {
      const response = await api.get('/schedules', {
        params: { date, status: 'active' }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get schedules by route ID
  getSchedulesByRoute: async (routeId, params = {}) => {
    try {
      const response = await api.get('/schedules', {
        params: { route_id: routeId, ...params }
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get schedule by ID
  getScheduleById: async (id) => {
    try {
      const response = await api.get(`/schedules/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search schedules by origin and destination with date
  searchSchedulesByRoute: async (origin, destination, date = null) => {
    try {
      const params = { origin, destination };
      if (date) {
        params.date = date;
      }
      const response = await api.get('/schedules', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new schedule (admin only)
  createSchedule: async (scheduleData) => {
    try {
      const response = await api.post('/schedules', scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update schedule (admin only)
  updateSchedule: async (id, scheduleData) => {
    try {
      const response = await api.put(`/schedules/${id}`, scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete schedule (admin only)
  deleteSchedule: async (id) => {
    try {
      const response = await api.delete(`/schedules/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default scheduleService;