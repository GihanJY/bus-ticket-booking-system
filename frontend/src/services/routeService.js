import api from './api';

const routeService = {
  // Get all routes with optional filters
  getAllRoutes: async (params = {}) => {
    try {
      const response = await api.get('/routes', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search routes by origin and/or destination
  searchRoutes: async (params) => {
    try {
      const response = await api.get('/routes', { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get route by ID
  getRouteById: async (id) => {
    try {
      const response = await api.get(`/routes/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create new route (admin only)
  createRoute: async (routeData) => {
    try {
      const response = await api.post('/routes', routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update route (admin only)
  updateRoute: async (id, routeData) => {
    try {
      const response = await api.put(`/routes/${id}`, routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete route (admin only)
  deleteRoute: async (id) => {
    try {
      const response = await api.delete(`/routes/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default routeService;