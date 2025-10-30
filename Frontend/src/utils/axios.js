import axios from "axios";

// Use correct Vite env var (MODE) and allow optional override via VITE_API_URL
const isDev = import.meta.env.MODE === 'development';
const devBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
    baseURL: isDev ? devBaseUrl : "/api",
    withCredentials: true,
});

// Interceptor to suppress expected 401 errors from check-auth endpoints
axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
        // Suppress console errors for expected 401s on check-auth endpoints
        if (error.response?.status === 401) {
            const url = error.config?.url || '';
            if (url.includes('/check-auth')) {
                // Expected 401 when not logged in - don't log to console
                return Promise.reject(error); // Still reject, but silently
            }
        }
        // For other errors, let them through (will be logged by default)
        return Promise.reject(error);
    }
);

export default axiosInstance; 