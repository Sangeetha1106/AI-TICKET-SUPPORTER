import api from './api';

export const chatWithAI = async (message) => {
  try {
    const response = await api.post('/ai/chat', { message });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to communicate with AI Assistant' };
  }
};

export const getRecommendations = async (preferences) => {
  try {
    const response = await api.post('/ai/recommend', preferences);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to get recommendations' };
  }
};

export const createPlanner = async (details) => {
  try {
    const response = await api.post('/ai/planner', details);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to create planner' };
  }
};

export const compareOptions = async (options) => {
  try {
    const response = await api.post('/ai/compare', options);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to compare options' };
  }
};