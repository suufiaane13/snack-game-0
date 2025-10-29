import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token d'authentification
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token'); // Changé de 'authToken' à 'token'
    console.log('🔍 AXIOS INTERCEPTOR - Looking for token:', token);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ AXIOS INTERCEPTOR - Token added to headers');
    } else {
      console.log('❌ AXIOS INTERCEPTOR - No token found');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('✅ AXIOS INTERCEPTOR - Response received:', response.status);
    return response;
  },
  (error) => {
    console.log('💥 AXIOS INTERCEPTOR - Response error:', error.response?.status);
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      console.log('🔐 AXIOS INTERCEPTOR - 401 error, clearing localStorage');
      localStorage.removeItem('token'); // Changé de 'authToken' à 'token'
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;

