import api from './api';

export const searchTrains = async (searchData) => {
  try {
    let formattedDate = searchData.date;
    if (formattedDate && formattedDate.includes('-')) {
      const parts = formattedDate.split('-');
      if (parts[0].length === 2) {
        // Convert DD-MM-YYYY to YYYY-MM-DD
        formattedDate = `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }

    const payload = {
      source: searchData.from,
      destination: searchData.to,
      travelDate: formattedDate
    };

    console.log("Request Payload:", payload);
    const response = await api.post('/search/train', payload);
    console.log("API Response:", response.data);

    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to search trains' };
  }
};