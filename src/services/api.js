const API_BASE_URL = 'http://localhost:5000/api';

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
    const token = localStorage.getItem('cineverse_token');

    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        },
        ...options
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'API request failed');
    }

    return data;
};

// Auth API
export const authAPI = {
    register: (userData) => apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    }),

    login: (credentials) => apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    }),

    getMe: () => apiCall('/auth/me'),

    verify: () => apiCall('/auth/verify')
};

// Movies API
export const moviesAPI = {
    getAll: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/movies${queryString ? `?${queryString}` : ''}`);
    },

    getById: (id) => apiCall(`/movies/${id}`),

    getShowtimes: (id, params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/movies/${id}/showtimes${queryString ? `?${queryString}` : ''}`);
    }
};

// Theaters API
export const theatersAPI = {
    getAll: () => apiCall('/theaters'),

    getById: (id) => apiCall(`/theaters/${id}`),

    getSeats: (showtimeId) => apiCall(`/theaters/showtime/${showtimeId}/seats`)
};

// Bookings API
export const bookingsAPI = {
    create: (bookingData) => apiCall('/bookings', {
        method: 'POST',
        body: JSON.stringify(bookingData)
    }),

    getMyBookings: () => apiCall('/bookings/my-bookings'),

    getById: (id) => apiCall(`/bookings/${id}`),

    cancel: (id) => apiCall(`/bookings/${id}/cancel`, {
        method: 'PUT'
    })
};

// User API
export const userAPI = {
    getProfile: () => apiCall('/users/profile'),

    updateProfile: (data) => apiCall('/users/profile', {
        method: 'PUT',
        body: JSON.stringify(data)
    }),

    changePassword: (data) => apiCall('/users/change-password', {
        method: 'PUT',
        body: JSON.stringify(data)
    }),

    getFavorites: () => apiCall('/users/favorites'),

    toggleFavorite: (movieId) => apiCall(`/users/favorites/${movieId}`, {
        method: 'POST'
    }),

    checkFavorite: (movieId) => apiCall(`/users/favorites/${movieId}/check`)
};

// Promo API
export const promoAPI = {
    validate: (code, orderAmount) => apiCall('/promos/validate', {
        method: 'POST',
        body: JSON.stringify({ code, orderAmount })
    }),

    getAll: () => apiCall('/promos')
};

// Admin API
export const adminAPI = {
    getStats: () => apiCall('/admin/stats'),

    getBookings: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/admin/bookings${queryString ? `?${queryString}` : ''}`);
    },

    getUsers: (params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(`/admin/users${queryString ? `?${queryString}` : ''}`);
    },

    updateBookingStatus: (id, status) => apiCall(`/admin/bookings/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status })
    }),

    addShowtimes: (data) => apiCall('/admin/showtimes', {
        method: 'POST',
        body: JSON.stringify(data)
    }),

    deleteShowtime: (id) => apiCall(`/admin/showtimes/${id}`, {
        method: 'DELETE'
    }),

    updateUserRole: (id, role) => apiCall(`/admin/users/${id}/role`, {
        method: 'PUT',
        body: JSON.stringify({ role })
    }),

    createMovie: (movieData) => apiCall('/movies', {
        method: 'POST',
        body: JSON.stringify(movieData)
    }),

    updateMovie: (id, movieData) => apiCall(`/movies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(movieData)
    }),

    deleteMovie: (id) => apiCall(`/movies/${id}`, {
        method: 'DELETE'
    })
};

export default {
    auth: authAPI,
    movies: moviesAPI,
    theaters: theatersAPI,
    bookings: bookingsAPI,
    user: userAPI,
    promo: promoAPI,
    admin: adminAPI
};
