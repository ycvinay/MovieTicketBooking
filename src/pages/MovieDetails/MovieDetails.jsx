import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, Clock, Calendar, Globe, Award, Play, ChevronRight, MapPin, Heart } from 'lucide-react';
import { moviesAPI, theatersAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import './MovieDetails.css';

const MovieDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated, isFavorite, toggleFavorite } = useAuth();
    const toast = useToast();

    const [movie, setMovie] = useState(null);
    const [theaters, setTheaters] = useState([]);
    const [showtimes, setShowtimes] = useState({});
    const [selectedDate, setSelectedDate] = useState(0);
    const [selectedTheater, setSelectedTheater] = useState(null);
    const [selectedShowtime, setSelectedShowtime] = useState(null);
    const [isFav, setIsFav] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [initialLoadDone, setInitialLoadDone] = useState(false);

    // Generate next 7 days for date selection
    const dates = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() + i);
        return {
            day: date.toLocaleDateString('en-US', { weekday: 'short' }),
            date: date.getDate(),
            month: date.toLocaleDateString('en-US', { month: 'short' }),
            full: date.toISOString().split('T')[0],
        };
    });

    useEffect(() => {
        loadMovieData();
    }, [id]);

    useEffect(() => {
        if (movie && isAuthenticated) {
            setIsFav(isFavorite(parseInt(id)));
        }
    }, [movie, isAuthenticated, isFavorite, id]);

    // Load showtimes only when selectedDate changes (not on initial load)

    useEffect(() => {
        if (movie && initialLoadDone) {
            loadShowtimes(dates[selectedDate].full);
        }
    }, [selectedDate]);

    const loadMovieData = async () => {
        try {
            setIsLoading(true);

            // Fetch movie details
            const { movie: movieData } = await moviesAPI.getById(id);
            setMovie(movieData);

            // Fetch theaters
            const { theaters: theaterData } = await theatersAPI.getAll();
            setTheaters(theaterData);

            // Fetch initial showtimes
            const today = dates[0].full;
            console.log('Initial load - fetching showtimes for:', today);
            const { showtimes: showtimeData } = await moviesAPI.getShowtimes(id, { date: today });
            console.log('Initial showtimes:', showtimeData);
            setShowtimes(showtimeData || {});
            setInitialLoadDone(true);

        } catch (error) {
            console.error('Failed to load movie:', error);
            toast.error('Failed to load movie details');
        } finally {
            setIsLoading(false);
        }
    };

    const loadShowtimes = async (date) => {
        try {
            console.log('Loading showtimes for date:', date);
            const { showtimes: showtimeData } = await moviesAPI.getShowtimes(id, { date });
            console.log('Received showtimes:', showtimeData);
            setShowtimes(showtimeData || {});
            // Reset selections when date changes
            setSelectedTheater(null);
            setSelectedShowtime(null);
        } catch (error) {
            console.error('Failed to load showtimes:', error);
            setShowtimes({});
        }
    };

    if (isLoading || !movie) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Loading movie details...</p>
            </div>
        );
    }

    const handleTheaterSelect = (theaterId) => {
        setSelectedTheater(theaterId);
        setSelectedShowtime(null);
    };

    const handleShowtimeSelect = (theaterId, show) => {
        console.log('Selected showtime:', show);
        setSelectedTheater(theaterId);
        setSelectedShowtime(show);
    };

    const handleFavoriteClick = async () => {
        if (!isAuthenticated) {
            toast.info('Please login to add favorites');
            navigate('/login', { state: { from: { pathname: `/movie/${id}` } } });
            return;
        }
        try {
            const nowFavorite = await toggleFavorite(parseInt(id));
            setIsFav(nowFavorite);
            if (nowFavorite) {
                toast.success(`${movie.title} added to favorites!`);
            } else {
                toast.info(`${movie.title} removed from favorites`);
            }
        } catch (error) {
            toast.error('Failed to update favorites');
        }
    };

    // Get theater showtimes for selected date
    const getTheaterShowtimes = (theaterId) => {
        const dateKey = dates[selectedDate].full;
        const shows = showtimes[dateKey]?.[theaterId]?.shows || [];
        if (shows.length > 0) {
            console.log(`Found ${shows.length} shows for theater ${theaterId} on ${dateKey}:`, shows);
        }
        return shows;
    };

    // Get poster URL (support both API and local format)
    const posterUrl = movie.poster_url || movie.poster;
    const backdropUrl = movie.backdrop_url || movie.backdrop;

    return (
        <div className="movie-details-page">
            {/* Hero Section */}
            <div
                className="movie-hero"
                style={{ backgroundImage: `url(${backdropUrl})` }}
            >
                <div className="hero-overlay"></div>
                <div className="container movie-hero-content">
                    <div className="movie-poster animate-fadeInUp">
                        <img src={posterUrl} alt={movie.title} />
                    </div>

                    <div className="movie-info animate-fadeInUp delay-100">
                        <div className="movie-badges">
                            {movie.genre.map((g) => (
                                <span key={g} className="genre-badge">{g}</span>
                            ))}
                        </div>

                        <div className="title-row">
                            <h1 className="movie-title">{movie.title}</h1>
                            <button
                                className={`favorite-btn ${isFav ? 'active' : ''}`}
                                onClick={handleFavoriteClick}
                                aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                            >
                                <Heart size={24} fill={isFav ? 'currentColor' : 'none'} />
                            </button>
                        </div>

                        <div className="movie-meta">
                            <span className="meta-item rating">
                                <Star size={18} fill="var(--color-gold)" stroke="var(--color-gold)" />
                                {movie.rating}/10
                            </span>
                            <span className="meta-item">
                                <Clock size={18} />
                                {movie.duration}
                            </span>
                            <span className="meta-item">
                                <Globe size={18} />
                                {movie.language}
                            </span>
                            <span className="meta-item">
                                <Award size={18} />
                                {movie.certificate}
                            </span>
                            <span className="meta-item">
                                <Calendar size={18} />
                                {movie.release_year || movie.releaseYear}
                            </span>
                        </div>

                        <p className="movie-synopsis">{movie.synopsis}</p>

                        <div className="movie-credits">
                            <div className="credit">
                                <span className="credit-label">Director</span>
                                <span className="credit-value">{movie.director}</span>
                            </div>
                            <div className="credit">
                                <span className="credit-label">Cast</span>
                                <span className="credit-value">
                                    {Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast_members}
                                </span>
                            </div>
                        </div>

                        <div className="movie-actions">
                            <button className="btn btn-secondary">
                                <Play size={18} fill="currentColor" />
                                Watch Trailer
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Booking Section */}
            <section className="booking-section">
                <div className="container">
                    <h2 className="section-title">
                        Select <span className="gradient-text">Show</span>
                    </h2>

                    {/* Date Selection */}
                    <div className="date-selector">
                        {dates.map((day, index) => (
                            <button
                                key={day.full}
                                className={`date-btn ${selectedDate === index ? 'active' : ''}`}
                                onClick={() => setSelectedDate(index)}
                            >
                                <span className="date-day">{day.day}</span>
                                <span className="date-number">{day.date}</span>
                                <span className="date-month">{day.month}</span>
                            </button>
                        ))}
                    </div>

                    {/* Theaters */}
                    <div className="theaters-list">
                        {theaters.map((theater) => {
                            const theaterShows = getTheaterShowtimes(theater.id);

                            return (
                                <div
                                    key={theater.id}
                                    className={`theater-card glass ${selectedTheater === theater.id ? 'selected' : ''}`}
                                >
                                    <div className="theater-info">
                                        <h3 className="theater-name">{theater.name}</h3>
                                        <p className="theater-location">
                                            <MapPin size={14} />
                                            {theater.location}
                                        </p>
                                        <div className="theater-amenities">
                                            {theater.amenities?.map((amenity) => (
                                                <span key={amenity} className="amenity-tag">{amenity}</span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="theater-showtimes">
                                        {theaterShows.length > 0 ? (
                                            theaterShows.map((show) => (
                                                <button
                                                    key={show.id}
                                                    className={`showtime-btn ${selectedTheater === theater.id && selectedShowtime?.id === show.id ? 'selected' : ''}`}
                                                    onClick={() => handleShowtimeSelect(theater.id, show)}
                                                >
                                                    {show.time}
                                                    {show.availableSeats < 50 && (
                                                        <span className="seats-left">
                                                            {show.availableSeats} left
                                                        </span>
                                                    )}
                                                </button>
                                            ))
                                        ) : (
                                            <span className="no-shows">No shows available</span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Proceed Button */}
                    {selectedTheater && selectedShowtime && (
                        <div className="booking-footer animate-fadeInUp">
                            <div className="selected-info">
                                <p>
                                    <strong>{movie.title}</strong> at{' '}
                                    <strong>{theaters.find(t => t.id === selectedTheater)?.name}</strong>
                                </p>
                                <p className="selected-time">
                                    {dates[selectedDate].day}, {dates[selectedDate].date} {dates[selectedDate].month} | {selectedShowtime.time}
                                </p>
                            </div>
                            <Link
                                to={`/seats/${movie.id}?theater=${selectedTheater}&showtime=${encodeURIComponent(selectedShowtime.time)}&date=${dates[selectedDate].full}&showtimeId=${selectedShowtime.id}`}
                                className="btn btn-primary"
                            >
                                Select Seats
                                <ChevronRight size={18} />
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MovieDetails;
