import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [favorites, setFavorites] = useState([]);

    useEffect(() => {
        // Check for existing session
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('cineverse_token');
        if (token) {
            try {
                const { user: userData } = await authAPI.getMe();
                setUser(userData);
                // Load favorites - API returns array of movie objects
                try {
                    const { favorites: favData } = await userAPI.getFavorites();
                    // favData is an array of movie objects, extract IDs
                    setFavorites(Array.isArray(favData) ? favData.map(m => m.id) : []);
                } catch (e) {
                    console.error('Failed to load favorites:', e);
                    setFavorites([]);
                }
            } catch (error) {
                // Token is invalid, clear it
                localStorage.removeItem('cineverse_token');
            }
        }
        setIsLoading(false);
    };

    const login = async (email, password) => {
        const response = await authAPI.login({ email, password });
        localStorage.setItem('cineverse_token', response.token);
        setUser(response.user);
        return response.user;
    };

    const register = async (name, email, phone, password) => {
        const response = await authAPI.register({ name, email, phone, password });
        localStorage.setItem('cineverse_token', response.token);
        setUser(response.user);
        return response.user;
    };

    const logout = () => {
        setUser(null);
        setFavorites([]);
        localStorage.removeItem('cineverse_token');
    };

    const updateUser = async (updates) => {
        await userAPI.updateProfile(updates);
        setUser(prev => ({ ...prev, ...updates }));
    };

    const toggleFavorite = async (movieId) => {
        const { isFavorite } = await userAPI.toggleFavorite(movieId);
        if (isFavorite) {
            setFavorites(prev => [...prev, movieId]);
        } else {
            setFavorites(prev => prev.filter(id => id !== movieId));
        }
        return isFavorite;
    };

    const isFavorite = (movieId) => {
        return favorites.includes(movieId);
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            favorites,
            login,
            register,
            logout,
            updateUser,
            toggleFavorite,
            isFavorite,
            checkAuth
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
