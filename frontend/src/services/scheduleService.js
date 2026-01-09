import api from './api';

const scheduleService = {
  // Get all schedules
  getAllSchedules: async () => {
    try {
      const response = await api.get('/schedules');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search schedules with filters
  searchSchedules: async (params) => {
    try {
      // params can include: route_id, date, status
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
  getSchedulesByRoute: async (routeId) => {
    try {
      const response = await api.get('/schedules', {
        params: { route_id: routeId }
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

  // Create new schedule (admin)
  createSchedule: async (scheduleData) => {
    try {
      const response = await api.post('/schedules', scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update schedule (admin)
  updateSchedule: async (id, scheduleData) => {
    try {
      const response = await api.put(`/schedules/${id}`, scheduleData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete schedule (admin)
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