import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    withCredentials: true, // Send HTTP-only cookies with every request
    headers: {
        'Content-Type': 'application/json',
    },
});

// Response interceptor: handle auth errors globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const message = error.response?.data?.message || error.message || 'Network error';
        return Promise.reject(new Error(message));
    }
);

export default api;
