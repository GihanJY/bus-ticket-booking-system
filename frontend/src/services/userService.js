import api from './api';

const userService = {
  // Get current user profile
  getCurrentUser: async () => {
    try {
      const response = await api.get('/users/me');
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update current user profile
  updateProfile: async (userData) => {
    try {
      const response = await api.put('/users/me', userData);
      localStorage.setItem('user', JSON.stringify(response.data));
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Change password
  changePassword: async (passwordData) => {
    try {
      const response = await api.put('/users/me/password', passwordData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete current user account
  deleteAccount: async (password) => {
    try {
      const response = await api.delete('/users/me', { data: { password } });
      localStorage.removeItem('user');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Logout user
  logoutUser: async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('user');
    }
  }
};

export default userService;