import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    Calendar,
    MapPin,
    Clock,
    Ticket,
    Heart,
    LogOut,
    Edit2,
    ChevronRight,
    Film,
    Star,
    Loader,
    XCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { bookingsAPI, userAPI } from '../../services/api';
import './Profile.css';

const Profile = () => {
    const { user, isAuthenticated, logout, updateUser } = useAuth();
    const toast = useToast();
    const [activeTab, setActiveTab] = useState('bookings');
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        name: user?.name || '',
        phone: user?.phone || ''
    });

    // Data states
    const [bookings, setBookings] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [favoriteMovies, setFavoriteMovies] = useState([]);
    const [isLoadingBookings, setIsLoadingBookings] = useState(true);
    const [isLoadingFavorites, setIsLoadingFavorites] = useState(true);

    useEffect(() => {
        if (isAuthenticated) {
            loadBookings();
            loadFavorites();
        }
    }, [isAuthenticated]);

    const loadBookings = async () => {
        try {
            setIsLoadingBookings(true);
            const { bookings: data } = await bookingsAPI.getMyBookings();
            setBookings(data || []);
        } catch (error) {
            console.error('Failed to load bookings:', error);
            setBookings([]);
        } finally {
            setIsLoadingBookings(false);
        }
    };

    const loadFavorites = async () => {
        try {
            setIsLoadingFavorites(true);
            // API returns full movie objects, not just IDs
            const { favorites: favMovies } = await userAPI.getFavorites();
            setFavorites(favMovies?.map(m => m.id) || []);
            setFavoriteMovies(favMovies || []);
        } catch (error) {
            console.error('Failed to load favorites:', error);
            setFavorites([]);
            setFavoriteMovies([]);
        } finally {
            setIsLoadingFavorites(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        try {
            await bookingsAPI.cancel(bookingId);
            toast.success('Booking cancelled successfully');
            loadBookings(); // Refresh bookings
        } catch (error) {
            toast.error('Failed to cancel booking');
        }
    };

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: { pathname: '/profile' } }} />;
    }

    const handleSaveProfile = async () => {
        try {
            await updateUser(editData);
            setIsEditing(false);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        }
    };

    const handleLogout = () => {
        logout();
        toast.info('You have been logged out');
    };

    const tabs = [
        { id: 'bookings', label: 'My Bookings', count: bookings.length },
        { id: 'favorites', label: 'Favorites', count: favoriteMovies.length },
        { id: 'settings', label: 'Settings' }
    ];

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'confirmed': return 'status-confirmed';
            case 'completed': return 'status-completed';
            case 'cancelled': return 'status-cancelled';
            default: return '';
        }
    };

    return (
        <div className="profile-page">
            <div className="container">
                {/* Profile Header */}
                <div className="profile-header glass">
                    <div className="profile-avatar">
                        <span>{user.name?.charAt(0).toUpperCase()}</span>
                    </div>

                    <div className="profile-info">
                        {isEditing ? (
                            <div className="edit-form">
                                <input
                                    type="text"
                                    value={editData.name}
                                    onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                                    placeholder="Full Name"
                                />
                                <input
                                    type="tel"
                                    value={editData.phone}
                                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                                    placeholder="Phone Number"
                                />
                                <div className="edit-actions">
                                    <button className="btn btn-primary btn-sm" onClick={handleSaveProfile}>
                                        Save Changes
                                    </button>
                                    <button className="btn btn-secondary btn-sm" onClick={() => setIsEditing(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <h1 className="profile-name">{user.name}</h1>
                                <div className="profile-details">
                                    <span className="detail">
                                        <Mail size={14} />
                                        {user.email}
                                    </span>
                                    {user.phone && (
                                        <span className="detail">
                                            <Phone size={14} />
                                            {user.phone}
                                        </span>
                                    )}
                                    <span className="detail">
                                        <Calendar size={14} />
                                        Member since {formatDate(user.createdAt || user.created_at)}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="profile-actions">
                        {!isEditing && (
                            <button className="action-btn" onClick={() => setIsEditing(true)}>
                                <Edit2 size={18} />
                                Edit Profile
                            </button>
                        )}
                        <button className="action-btn logout" onClick={handleLogout}>
                            <LogOut size={18} />
                            Logout
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="profile-stats">
                    <div className="stat-card glass">
                        <Ticket size={24} />
                        <div>
                            <span className="stat-value">{bookings.length}</span>
                            <span className="stat-label">Total Bookings</span>
                        </div>
                    </div>
                    <div className="stat-card glass">
                        <Heart size={24} />
                        <div>
                            <span className="stat-value">{favoriteMovies.length}</span>
                            <span className="stat-label">Favorites</span>
                        </div>
                    </div>
                    <div className="stat-card glass">
                        <Film size={24} />
                        <div>
                            <span className="stat-value">
                                {bookings.filter(b => b.booking_status === 'completed').length}
                            </span>
                            <span className="stat-label">Movies Watched</span>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="profile-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                            {tab.count !== undefined && (
                                <span className="tab-count">{tab.count}</span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Tab Content */}
                <div className="tab-content">
                    {activeTab === 'bookings' && (
                        <div className="bookings-list">
                            {isLoadingBookings ? (
                                <div className="loading-state">
                                    <Loader size={32} className="spin" />
                                    <p>Loading bookings...</p>
                                </div>
                            ) : bookings.length > 0 ? (
                                bookings.map(booking => (
                                    <div key={booking.id} className="booking-card glass">
                                        <img
                                            src={booking.poster_url || '/placeholder-movie.jpg'}
                                            alt={booking.movie_title}
                                            className="booking-poster"
                                        />
                                        <div className="booking-info">
                                            <h3>{booking.movie_title}</h3>
                                            <div className="booking-meta">
                                                <span><Calendar size={14} /> {formatDate(booking.show_date)}</span>
                                                <span><Clock size={14} /> {booking.show_time}</span>
                                                <span><MapPin size={14} /> {booking.theater_name}</span>
                                            </div>
                                            <div className="booking-seats">
                                                <Ticket size={14} />
                                                <span>Seats: {Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}</span>
                                            </div>
                                            <span className={`booking-status ${getStatusColor(booking.booking_status)}`}>
                                                {booking.booking_status}
                                            </span>
                                        </div>
                                        <div className="booking-right">
                                            <span className="booking-id">#{booking.booking_code}</span>
                                            <span className="booking-amount">₹{booking.total_amount}</span>
                                            {booking.booking_status === 'confirmed' && (
                                                <button
                                                    className="cancel-btn"
                                                    onClick={() => handleCancelBooking(booking.id)}
                                                >
                                                    <XCircle size={14} />
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="empty-state">
                                    <Ticket size={48} />
                                    <h3>No Bookings Yet</h3>
                                    <p>Your booking history will appear here</p>
                                    <Link to="/movies" className="btn btn-primary">
                                        Browse Movies
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'favorites' && (
                        <div className="favorites-grid">
                            {isLoadingFavorites ? (
                                <div className="loading-state">
                                    <Loader size={32} className="spin" />
                                    <p>Loading favorites...</p>
                                </div>
                            ) : favoriteMovies.length > 0 ? (
                                favoriteMovies.map(movie => (
                                    <Link to={`/movie/${movie.id}`} key={movie.id} className="favorite-card glass">
                                        <img src={movie.poster_url || movie.poster} alt={movie.title} />
                                        <div className="favorite-info">
                                            <h3>{movie.title}</h3>
                                            <div className="favorite-meta">
                                                <span className="rating">
                                                    <Star size={12} fill="var(--color-gold)" stroke="var(--color-gold)" />
                                                    {movie.rating}
                                                </span>
                                                <span>{movie.genre[0]}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="empty-state">
                                    <Heart size={48} />
                                    <h3>No Favorites Yet</h3>
                                    <p>Movies you love will appear here</p>
                                    <Link to="/movies" className="btn btn-primary">
                                        Explore Movies
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="settings-section glass">
                            <h3>Notification Preferences</h3>
                            <div className="settings-list">
                                <label className="setting-item">
                                    <div>
                                        <strong>Email Notifications</strong>
                                        <p>Receive booking confirmations and updates</p>
                                    </div>
                                    <input type="checkbox" defaultChecked className="toggle" />
                                </label>
                                <label className="setting-item">
                                    <div>
                                        <strong>SMS Notifications</strong>
                                        <p>Get booking reminders via SMS</p>
                                    </div>
                                    <input type="checkbox" defaultChecked className="toggle" />
                                </label>
                                <label className="setting-item">
                                    <div>
                                        <strong>Promotional Alerts</strong>
                                        <p>Receive exclusive offers and discounts</p>
                                    </div>
                                    <input type="checkbox" className="toggle" />
                                </label>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
