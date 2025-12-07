import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
    LayoutDashboard, Film, Users, Calendar, DollarSign,
    TrendingUp, Eye, Edit, Trash2, Plus, Search,
    ChevronRight, Clock, MapPin, Ticket, X, Save,
    Shield, UserCheck, UserX, RefreshCw, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { adminAPI, moviesAPI, theatersAPI } from '../../services/api';
import './Admin.css';

const AdminDashboard = () => {
    const { user, isAuthenticated } = useAuth();
    const toast = useToast();

    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);
    const [recentBookings, setRecentBookings] = useState([]);
    const [popularMovies, setPopularMovies] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [allMovies, setAllMovies] = useState([]);
    const [allUsers, setAllUsers] = useState([]);
    const [theaters, setTheaters] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [showMovieModal, setShowMovieModal] = useState(false);
    const [showShowtimeModal, setShowShowtimeModal] = useState(false);
    const [editingMovie, setEditingMovie] = useState(null);
    const [selectedMovieForShowtime, setSelectedMovieForShowtime] = useState(null);

    // Movie form
    const [movieForm, setMovieForm] = useState({
        title: '', synopsis: '', director: '', cast: '',
        genre: '', duration: '', releaseYear: '', language: 'English',
        certificate: 'UA', rating: '7.5', posterUrl: '', backdropUrl: '',
        priceStandard: '150', pricePremium: '250', priceVip: '400',
        isNowShowing: true, isFeatured: false
    });

    // Showtime form
    const [showtimeForm, setShowtimeForm] = useState({
        theaterId: '', showDate: '', showTimes: ''
    });

    useEffect(() => {
        if (user?.role === 'admin') {
            loadDashboardData();
            loadTheaters();
        }
    }, [user]);

    const loadDashboardData = async () => {
        try {
            setIsLoading(true);
            const data = await adminAPI.getStats();
            setStats(data.stats);
            setRecentBookings(data.recentBookings);
            setPopularMovies(data.popularMovies);
        } catch (error) {
            toast.error('Failed to load dashboard data');
        } finally {
            setIsLoading(false);
        }
    };

    const loadTheaters = async () => {
        try {
            const { theaters: data } = await theatersAPI.getAll();
            setTheaters(data);
        } catch (error) {
            console.error('Failed to load theaters');
        }
    };

    const loadAllBookings = async () => {
        try {
            const { bookings } = await adminAPI.getBookings({ limit: 100 });
            setAllBookings(bookings);
        } catch (error) {
            toast.error('Failed to load bookings');
        }
    };

    const loadAllMovies = async () => {
        try {
            const { movies } = await moviesAPI.getAll();
            setAllMovies(movies);
        } catch (error) {
            toast.error('Failed to load movies');
        }
    };

    const loadAllUsers = async () => {
        try {
            const { users } = await adminAPI.getUsers();
            setAllUsers(users);
        } catch (error) {
            toast.error('Failed to load users');
        }
    };

    const handleTabChange = (tab) => {
        setActiveTab(tab);
        setSearchQuery('');
        if (tab === 'bookings' && allBookings.length === 0) {
            loadAllBookings();
        }
        if (tab === 'movies' && allMovies.length === 0) {
            loadAllMovies();
        }
        if (tab === 'users' && allUsers.length === 0) {
            loadAllUsers();
        }
    };

    const handleAddMovie = () => {
        setEditingMovie(null);
        setMovieForm({
            title: '', synopsis: '', director: '', cast: '',
            genre: '', duration: '', releaseYear: new Date().getFullYear().toString(), language: 'English',
            certificate: 'UA', rating: '7.5', posterUrl: '', backdropUrl: '',
            priceStandard: '150', pricePremium: '250', priceVip: '400',
            isNowShowing: true, isFeatured: false
        });
        setShowMovieModal(true);
    };

    const handleEditMovie = (movie) => {
        setEditingMovie(movie);
        setMovieForm({
            title: movie.title,
            synopsis: movie.synopsis || '',
            director: movie.director || '',
            cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast || '',
            genre: Array.isArray(movie.genre) ? movie.genre.join(', ') : movie.genre || '',
            duration: movie.duration || '',
            releaseYear: movie.release_year?.toString() || '',
            language: movie.language || 'English',
            certificate: movie.certificate || 'UA',
            rating: movie.rating?.toString() || '7.5',
            posterUrl: movie.poster_url || '',
            backdropUrl: movie.backdrop_url || '',
            priceStandard: movie.price?.standard?.toString() || movie.price_standard?.toString() || '150',
            pricePremium: movie.price?.premium?.toString() || movie.price_premium?.toString() || '250',
            priceVip: movie.price?.vip?.toString() || movie.price_vip?.toString() || '400',
            isNowShowing: movie.is_now_showing ?? true,
            isFeatured: movie.is_featured ?? false
        });
        setShowMovieModal(true);
    };

    const handleSaveMovie = async () => {
        try {
            const movieData = {
                title: movieForm.title,
                synopsis: movieForm.synopsis,
                director: movieForm.director,
                cast: movieForm.cast.split(',').map(c => c.trim()),
                genre: movieForm.genre.split(',').map(g => g.trim()),
                duration: movieForm.duration,
                releaseYear: parseInt(movieForm.releaseYear),
                language: movieForm.language,
                certificate: movieForm.certificate,
                rating: parseFloat(movieForm.rating),
                posterUrl: movieForm.posterUrl,
                backdropUrl: movieForm.backdropUrl,
                prices: {
                    standard: parseInt(movieForm.priceStandard),
                    premium: parseInt(movieForm.pricePremium),
                    vip: parseInt(movieForm.priceVip)
                },
                isNowShowing: movieForm.isNowShowing,
                isFeatured: movieForm.isFeatured
            };

            if (editingMovie) {
                await adminAPI.updateMovie(editingMovie.id, movieData);
                toast.success('Movie updated successfully');
                setAllMovies(prev => prev.map(m =>
                    m.id === editingMovie.id ? { ...m, ...movieData, id: editingMovie.id } : m
                ));
            } else {
                const result = await adminAPI.createMovie(movieData);
                toast.success('Movie added successfully');
                loadAllMovies();
            }
            setShowMovieModal(false);
        } catch (error) {
            toast.error(error.message || 'Failed to save movie');
        }
    };

    const handleDeleteMovie = async (id) => {
        if (!window.confirm('Are you sure you want to delete this movie? This will also delete all associated showtimes and bookings.')) return;
        try {
            await adminAPI.deleteMovie(id);
            toast.success('Movie deleted');
            setAllMovies(prev => prev.filter(m => m.id !== id));
        } catch (error) {
            toast.error('Failed to delete movie');
        }
    };

    const handleUpdateBookingStatus = async (id, status) => {
        try {
            await adminAPI.updateBookingStatus(id, status);
            toast.success('Booking status updated');
            setAllBookings(prev => prev.map(b =>
                b.id === id ? { ...b, booking_status: status } : b
            ));
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const handleToggleUserRole = async (userId, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        if (!window.confirm(`Are you sure you want to ${newRole === 'admin' ? 'make this user an admin' : 'remove admin privileges'}?`)) return;

        try {
            await adminAPI.updateUserRole(userId, newRole);
            toast.success(`User role updated to ${newRole}`);
            setAllUsers(prev => prev.map(u =>
                u.id === userId ? { ...u, role: newRole } : u
            ));
        } catch (error) {
            toast.error('Failed to update user role');
        }
    };

    const handleAddShowtime = (movie) => {
        setSelectedMovieForShowtime(movie);
        setShowtimeForm({
            theaterId: theaters[0]?.id?.toString() || '',
            showDate: new Date().toISOString().split('T')[0],
            showTimes: '10:00, 14:00, 18:00, 21:00'
        });
        setShowShowtimeModal(true);
    };

    const handleSaveShowtime = async () => {
        try {
            const times = showtimeForm.showTimes.split(',').map(t => t.trim());
            await adminAPI.addShowtimes({
                movieId: selectedMovieForShowtime.id,
                theaterId: parseInt(showtimeForm.theaterId),
                showDate: showtimeForm.showDate,
                times: times
            });
            toast.success('Showtimes added successfully');
            setShowShowtimeModal(false);
        } catch (error) {
            toast.error(error.message || 'Failed to add showtimes');
        }
    };

    // Redirect if not admin
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role !== 'admin') {
        return (
            <div className="admin-page">
                <div className="admin-access-denied">
                    <AlertCircle size={64} />
                    <h1>Access Denied</h1>
                    <p>You don't have permission to access this page.</p>
                    <Link to="/" className="btn btn-primary">Go Home</Link>
                </div>
            </div>
        );
    }

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    // Filter functions
    const filteredBookings = allBookings.filter(b =>
        !searchQuery ||
        b.booking_code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.movie_title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.user_name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredMovies = allMovies.filter(m =>
        !searchQuery ||
        m.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredUsers = allUsers.filter(u =>
        !searchQuery ||
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="admin-page">
            {/* Sidebar */}
            <aside className="admin-sidebar glass">
                <div className="sidebar-header">
                    <Film size={28} />
                    <span>CineVerse <strong>Admin</strong></span>
                </div>

                <nav className="sidebar-nav">
                    <button
                        className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
                        onClick={() => handleTabChange('dashboard')}
                    >
                        <LayoutDashboard size={20} />
                        Dashboard
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'bookings' ? 'active' : ''}`}
                        onClick={() => handleTabChange('bookings')}
                    >
                        <Ticket size={20} />
                        Bookings
                        {stats?.totalBookings > 0 && (
                            <span className="nav-badge">{stats.totalBookings}</span>
                        )}
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'movies' ? 'active' : ''}`}
                        onClick={() => handleTabChange('movies')}
                    >
                        <Film size={20} />
                        Movies
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => handleTabChange('users')}
                    >
                        <Users size={20} />
                        Users
                    </button>
                    <button
                        className={`nav-item ${activeTab === 'showtimes' ? 'active' : ''}`}
                        onClick={() => handleTabChange('showtimes')}
                    >
                        <Calendar size={20} />
                        Showtimes
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <div className="admin-user-info">
                        <div className="admin-avatar">{user?.name?.charAt(0)}</div>
                        <div>
                            <strong>{user?.name}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>
                    <Link to="/" className="back-to-site">
                        <ChevronRight size={16} />
                        Back to Site
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                {/* Dashboard Tab */}
                {activeTab === 'dashboard' && (
                    <div className="admin-content">
                        <header className="admin-header">
                            <div>
                                <h1>Dashboard</h1>
                                <p>Welcome back, {user?.name}! Here's what's happening.</p>
                            </div>
                            <button className="btn btn-secondary" onClick={loadDashboardData}>
                                <RefreshCw size={16} />
                                Refresh
                            </button>
                        </header>

                        {isLoading ? (
                            <div className="loading-screen">
                                <div className="loading-spinner"></div>
                                <p>Loading dashboard...</p>
                            </div>
                        ) : (
                            <>
                                {/* Stats Grid */}
                                <div className="stats-grid">
                                    <div className="stat-card glass">
                                        <div className="stat-icon users">
                                            <Users size={24} />
                                        </div>
                                        <div className="stat-info">
                                            <span className="stat-value">{stats?.totalUsers || 0}</span>
                                            <span className="stat-label">Total Users</span>
                                        </div>
                                    </div>
                                    <div className="stat-card glass">
                                        <div className="stat-icon movies">
                                            <Film size={24} />
                                        </div>
                                        <div className="stat-info">
                                            <span className="stat-value">{stats?.totalMovies || 0}</span>
                                            <span className="stat-label">Movies</span>
                                        </div>
                                    </div>
                                    <div className="stat-card glass">
                                        <div className="stat-icon bookings">
                                            <Ticket size={24} />
                                        </div>
                                        <div className="stat-info">
                                            <span className="stat-value">{stats?.totalBookings || 0}</span>
                                            <span className="stat-label">Bookings</span>
                                        </div>
                                    </div>
                                    <div className="stat-card glass">
                                        <div className="stat-icon revenue">
                                            <DollarSign size={24} />
                                        </div>
                                        <div className="stat-info">
                                            <span className="stat-value">{formatCurrency(stats?.totalRevenue)}</span>
                                            <span className="stat-label">Total Revenue</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Charts Row */}
                                <div className="dashboard-row">
                                    {/* Recent Bookings */}
                                    <div className="dashboard-card glass">
                                        <div className="card-header">
                                            <h3>Recent Bookings</h3>
                                            <span className="today-badge">{stats?.todayBookings || 0} today</span>
                                        </div>
                                        <div className="bookings-list">
                                            {recentBookings.length === 0 ? (
                                                <p className="no-data">No recent bookings</p>
                                            ) : (
                                                recentBookings.slice(0, 5).map(booking => (
                                                    <div key={booking.id} className="booking-item">
                                                        <div className="booking-info">
                                                            <strong>{booking.movie_title}</strong>
                                                            <span>
                                                                {booking.user_name} • {Array.isArray(booking.seats) ? booking.seats.length : 1} tickets
                                                            </span>
                                                        </div>
                                                        <div className="booking-amount">
                                                            {formatCurrency(booking.total_amount)}
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>

                                    {/* Popular Movies */}
                                    <div className="dashboard-card glass">
                                        <div className="card-header">
                                            <h3>Popular Movies</h3>
                                            <TrendingUp size={18} />
                                        </div>
                                        <div className="popular-movies-list">
                                            {popularMovies.length === 0 ? (
                                                <p className="no-data">No data available</p>
                                            ) : (
                                                popularMovies.map((movie, index) => (
                                                    <div key={movie.id} className="popular-movie-item">
                                                        <span className="rank">{index + 1}</span>
                                                        <div className="movie-info">
                                                            <strong>{movie.title}</strong>
                                                            <span>{movie.booking_count || 0} bookings</span>
                                                        </div>
                                                        <span className="movie-revenue">
                                                            {formatCurrency(movie.revenue)}
                                                        </span>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Bookings Tab */}
                {activeTab === 'bookings' && (
                    <div className="admin-content">
                        <header className="admin-header">
                            <h1>Bookings Management</h1>
                            <div className="header-actions">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search by booking code, movie, or user..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="btn btn-secondary" onClick={loadAllBookings}>
                                    <RefreshCw size={16} />
                                </button>
                            </div>
                        </header>

                        <div className="data-table glass">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Booking ID</th>
                                        <th>User</th>
                                        <th>Movie</th>
                                        <th>Date & Time</th>
                                        <th>Seats</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredBookings.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="no-data">No bookings found</td>
                                        </tr>
                                    ) : (
                                        filteredBookings.map(booking => (
                                            <tr key={booking.id}>
                                                <td><code>{booking.booking_code}</code></td>
                                                <td>
                                                    <div className="user-cell">
                                                        <strong>{booking.user_name}</strong>
                                                        <span>{booking.user_email}</span>
                                                    </div>
                                                </td>
                                                <td>{booking.movie_title}</td>
                                                <td>
                                                    <div className="datetime-cell">
                                                        <span>{formatDate(booking.show_date)}</span>
                                                        <span>{booking.show_time}</span>
                                                    </div>
                                                </td>
                                                <td>{Array.isArray(booking.seats) ? booking.seats.join(', ') : booking.seats}</td>
                                                <td><strong>{formatCurrency(booking.total_amount)}</strong></td>
                                                <td>
                                                    <span className={`status-badge ${booking.booking_status}`}>
                                                        {booking.booking_status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <select
                                                        value={booking.booking_status}
                                                        onChange={(e) => handleUpdateBookingStatus(booking.id, e.target.value)}
                                                        className="status-select"
                                                    >
                                                        <option value="confirmed">Confirmed</option>
                                                        <option value="completed">Completed</option>
                                                        <option value="cancelled">Cancelled</option>
                                                    </select>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Movies Tab */}
                {activeTab === 'movies' && (
                    <div className="admin-content">
                        <header className="admin-header">
                            <h1>Movies Management</h1>
                            <div className="header-actions">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search movies..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="btn btn-primary" onClick={handleAddMovie}>
                                    <Plus size={18} />
                                    Add Movie
                                </button>
                            </div>
                        </header>

                        <div className="movies-grid">
                            {filteredMovies.map(movie => (
                                <div key={movie.id} className="movie-admin-card glass">
                                    <img src={movie.poster_url || movie.poster} alt={movie.title} />
                                    <div className="movie-card-overlay">
                                        <div className="movie-badges">
                                            {movie.is_featured && <span className="badge featured">Featured</span>}
                                            {movie.is_now_showing && <span className="badge now-showing">Now Showing</span>}
                                        </div>
                                    </div>
                                    <div className="movie-card-content">
                                        <h3>{movie.title}</h3>
                                        <p>{Array.isArray(movie.genre) ? movie.genre.join(' • ') : movie.genre}</p>
                                        <div className="movie-card-meta">
                                            <span>⭐ {movie.rating}</span>
                                            <span>{movie.duration}</span>
                                        </div>
                                        <div className="movie-card-actions">
                                            <button
                                                className="btn-icon"
                                                title="Add Showtimes"
                                                onClick={() => handleAddShowtime(movie)}
                                            >
                                                <Calendar size={16} />
                                            </button>
                                            <button
                                                className="btn-icon"
                                                title="Edit"
                                                onClick={() => handleEditMovie(movie)}
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                className="btn-icon delete"
                                                title="Delete"
                                                onClick={() => handleDeleteMovie(movie.id)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Users Tab */}
                {activeTab === 'users' && (
                    <div className="admin-content">
                        <header className="admin-header">
                            <h1>Users Management</h1>
                            <div className="header-actions">
                                <div className="search-box">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search users..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <button className="btn btn-secondary" onClick={loadAllUsers}>
                                    <RefreshCw size={16} />
                                </button>
                            </div>
                        </header>

                        <div className="data-table glass">
                            <table>
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>User</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th>Bookings</th>
                                        <th>Joined</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="no-data">
                                                {allUsers.length === 0 ? 'Loading users...' : 'No users found'}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map(u => (
                                            <tr key={u.id}>
                                                <td>#{u.id}</td>
                                                <td>
                                                    <div className="user-cell">
                                                        <div className="user-avatar">{u.name?.charAt(0)}</div>
                                                        <strong>{u.name}</strong>
                                                    </div>
                                                </td>
                                                <td>{u.email}</td>
                                                <td>{u.phone || 'N/A'}</td>
                                                <td>
                                                    <span className={`role-badge ${u.role}`}>
                                                        {u.role === 'admin' ? <Shield size={12} /> : <Users size={12} />}
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td>{u.booking_count || 0}</td>
                                                <td>{formatDate(u.created_at)}</td>
                                                <td>
                                                    {u.id !== user.id && (
                                                        <button
                                                            className={`btn-icon ${u.role === 'admin' ? 'warning' : 'success'}`}
                                                            title={u.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                                            onClick={() => handleToggleUserRole(u.id, u.role)}
                                                        >
                                                            {u.role === 'admin' ? <UserX size={16} /> : <UserCheck size={16} />}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Showtimes Tab */}
                {activeTab === 'showtimes' && (
                    <div className="admin-content">
                        <header className="admin-header">
                            <h1>Showtimes Management</h1>
                            <p>Add showtimes from the Movies tab by clicking the calendar icon</p>
                        </header>

                        <div className="showtimes-info glass">
                            <Calendar size={48} />
                            <h3>Manage Showtimes</h3>
                            <p>To add showtimes for a movie:</p>
                            <ol>
                                <li>Go to the <strong>Movies</strong> tab</li>
                                <li>Find the movie you want to add showtimes for</li>
                                <li>Click the <Calendar size={14} /> calendar icon</li>
                                <li>Select theater, date, and times</li>
                            </ol>
                            <button className="btn btn-primary" onClick={() => handleTabChange('movies')}>
                                <Film size={18} />
                                Go to Movies
                            </button>
                        </div>
                    </div>
                )}
            </main>

            {/* Movie Modal */}
            {showMovieModal && (
                <div className="modal-overlay" onClick={() => setShowMovieModal(false)}>
                    <div className="modal glass" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingMovie ? 'Edit Movie' : 'Add New Movie'}</h2>
                            <button className="close-btn" onClick={() => setShowMovieModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-grid">
                                <div className="form-group full-width">
                                    <label>Title *</label>
                                    <input
                                        type="text"
                                        value={movieForm.title}
                                        onChange={e => setMovieForm({ ...movieForm, title: e.target.value })}
                                        placeholder="Movie title"
                                    />
                                </div>
                                <div className="form-group full-width">
                                    <label>Synopsis</label>
                                    <textarea
                                        value={movieForm.synopsis}
                                        onChange={e => setMovieForm({ ...movieForm, synopsis: e.target.value })}
                                        placeholder="Brief description"
                                        rows={3}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Director</label>
                                    <input
                                        type="text"
                                        value={movieForm.director}
                                        onChange={e => setMovieForm({ ...movieForm, director: e.target.value })}
                                        placeholder="Director name"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Cast (comma-separated)</label>
                                    <input
                                        type="text"
                                        value={movieForm.cast}
                                        onChange={e => setMovieForm({ ...movieForm, cast: e.target.value })}
                                        placeholder="Actor 1, Actor 2..."
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Genre (comma-separated)</label>
                                    <input
                                        type="text"
                                        value={movieForm.genre}
                                        onChange={e => setMovieForm({ ...movieForm, genre: e.target.value })}
                                        placeholder="Action, Drama..."
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Duration</label>
                                    <input
                                        type="text"
                                        value={movieForm.duration}
                                        onChange={e => setMovieForm({ ...movieForm, duration: e.target.value })}
                                        placeholder="2h 30m"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Release Year</label>
                                    <input
                                        type="number"
                                        value={movieForm.releaseYear}
                                        onChange={e => setMovieForm({ ...movieForm, releaseYear: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Language</label>
                                    <select
                                        value={movieForm.language}
                                        onChange={e => setMovieForm({ ...movieForm, language: e.target.value })}
                                    >
                                        <option value="English">English</option>
                                        <option value="Hindi">Hindi</option>
                                        <option value="Tamil">Tamil</option>
                                        <option value="Telugu">Telugu</option>
                                        <option value="Malayalam">Malayalam</option>
                                        <option value="Kannada">Kannada</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Certificate</label>
                                    <select
                                        value={movieForm.certificate}
                                        onChange={e => setMovieForm({ ...movieForm, certificate: e.target.value })}
                                    >
                                        <option value="U">U</option>
                                        <option value="UA">UA</option>
                                        <option value="A">A</option>
                                        <option value="S">S</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Rating</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        max="10"
                                        value={movieForm.rating}
                                        onChange={e => setMovieForm({ ...movieForm, rating: e.target.value })}
                                    />
                                </div>
                                <div className="form-group full-width">
                                    <label>Poster URL</label>
                                    <input
                                        type="url"
                                        value={movieForm.posterUrl}
                                        onChange={e => setMovieForm({ ...movieForm, posterUrl: e.target.value })}
                                        placeholder="https://..."
                                    />
                                </div>
                                <div className="form-group full-width">
                                    <label>Backdrop URL</label>
                                    <input
                                        type="url"
                                        value={movieForm.backdropUrl}
                                        onChange={e => setMovieForm({ ...movieForm, backdropUrl: e.target.value })}
                                        placeholder="https://..."
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Standard Price (₹)</label>
                                    <input
                                        type="number"
                                        value={movieForm.priceStandard}
                                        onChange={e => setMovieForm({ ...movieForm, priceStandard: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Premium Price (₹)</label>
                                    <input
                                        type="number"
                                        value={movieForm.pricePremium}
                                        onChange={e => setMovieForm({ ...movieForm, pricePremium: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>VIP Price (₹)</label>
                                    <input
                                        type="number"
                                        value={movieForm.priceVip}
                                        onChange={e => setMovieForm({ ...movieForm, priceVip: e.target.value })}
                                    />
                                </div>
                                <div className="form-group checkbox-group">
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={movieForm.isNowShowing}
                                            onChange={e => setMovieForm({ ...movieForm, isNowShowing: e.target.checked })}
                                        />
                                        Now Showing
                                    </label>
                                    <label>
                                        <input
                                            type="checkbox"
                                            checked={movieForm.isFeatured}
                                            onChange={e => setMovieForm({ ...movieForm, isFeatured: e.target.checked })}
                                        />
                                        Featured
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowMovieModal(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveMovie}>
                                <Save size={16} />
                                {editingMovie ? 'Update Movie' : 'Add Movie'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Showtime Modal */}
            {showShowtimeModal && (
                <div className="modal-overlay" onClick={() => setShowShowtimeModal(false)}>
                    <div className="modal glass small" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add Showtimes</h2>
                            <button className="close-btn" onClick={() => setShowShowtimeModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p className="modal-info">
                                Adding showtimes for: <strong>{selectedMovieForShowtime?.title}</strong>
                            </p>
                            <div className="form-group">
                                <label>Theater</label>
                                <select
                                    value={showtimeForm.theaterId}
                                    onChange={e => setShowtimeForm({ ...showtimeForm, theaterId: e.target.value })}
                                >
                                    {theaters.map(t => (
                                        <option key={t.id} value={t.id}>{t.name} - {t.location}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Date</label>
                                <input
                                    type="date"
                                    value={showtimeForm.showDate}
                                    onChange={e => setShowtimeForm({ ...showtimeForm, showDate: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div className="form-group">
                                <label>Show Times (comma-separated, 24h format)</label>
                                <input
                                    type="text"
                                    value={showtimeForm.showTimes}
                                    onChange={e => setShowtimeForm({ ...showtimeForm, showTimes: e.target.value })}
                                    placeholder="10:00, 14:00, 18:00, 21:00"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowShowtimeModal(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveShowtime}>
                                <Plus size={16} />
                                Add Showtimes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
