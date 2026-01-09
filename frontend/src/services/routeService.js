import api from './api';

const routeService = {
  // Get all routes
  getAllRoutes: async () => {
    try {
      const response = await api.get('/routes');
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

  // Create new route (admin)
  createRoute: async (routeData) => {
    try {
      const response = await api.post('/routes', routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update route (admin)
  updateRoute: async (id, routeData) => {
    try {
      const response = await api.put(`/routes/${id}`, routeData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete route (admin)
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