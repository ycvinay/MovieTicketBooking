import { useState } from 'react';
import { Bell, BellOff, Calendar, Clock, Star } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import './ComingSoon.css';

const comingSoonMovies = [
    {
        id: 101,
        title: "Quantum Horizon",
        genre: ["Sci-Fi", "Thriller"],
        releaseDate: "2025-01-15",
        director: "James Cameron",
        cast: ["Chris Evans", "Scarlett Johansson"],
        synopsis: "A mind-bending journey through parallel dimensions where reality itself is the ultimate weapon.",
        poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1920&h=1080&fit=crop",
        trailer: true
    },
    {
        id: 102,
        title: "The Silent Storm",
        genre: ["Drama", "Thriller"],
        releaseDate: "2025-01-28",
        director: "Martin Scorsese",
        cast: ["Robert De Niro", "Al Pacino", "Joe Pesci"],
        synopsis: "When secrets surface in a small coastal town, three old friends must confront their troubled past.",
        poster: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63?w=1920&h=1080&fit=crop",
        trailer: false
    },
    {
        id: 103,
        title: "Eternal Summer",
        genre: ["Romance", "Comedy"],
        releaseDate: "2025-02-14",
        director: "Greta Gerwig",
        cast: ["Emma Stone", "Ryan Gosling"],
        synopsis: "A chance encounter in Venice leads to an unforgettable summer romance that defies all odds.",
        poster: "https://images.unsplash.com/photo-1518098268026-4e89f1a2cd8e?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=1920&h=1080&fit=crop",
        trailer: true
    },
    {
        id: 104,
        title: "Iron Legacy",
        genre: ["Action", "Adventure"],
        releaseDate: "2025-03-07",
        director: "Russo Brothers",
        cast: ["Dwayne Johnson", "Jason Statham", "Gal Gadot"],
        synopsis: "A retired special ops soldier must come out of hiding to save his family from a global threat.",
        poster: "https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?w=400&h=600&fit=crop",
        backdrop: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop",
        trailer: true
    }
];

const ComingSoon = () => {
    const [notifications, setNotifications] = useState([]);
    const toast = useToast();

    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const getDaysUntilRelease = (dateStr) => {
        const releaseDate = new Date(dateStr);
        const today = new Date();
        const diffTime = releaseDate - today;
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const toggleNotification = (movieId) => {
        if (notifications.includes(movieId)) {
            setNotifications(notifications.filter(id => id !== movieId));
            toast.info('Notification reminder removed');
        } else {
            setNotifications([...notifications, movieId]);
            toast.success("We'll notify you when this movie is available!", 'Reminder Set');
        }
    };

    return (
        <div className="coming-soon-page">
            {/* Hero */}
            <div className="coming-soon-hero">
                <div className="container">
                    <h1>Coming <span className="gradient-text">Soon</span></h1>
                    <p>Get ready for these exciting upcoming releases</p>
                </div>
            </div>

            {/* Movies List */}
            <div className="coming-soon-content container">
                {comingSoonMovies.map((movie, index) => {
                    const daysLeft = getDaysUntilRelease(movie.releaseDate);
                    const isNotified = notifications.includes(movie.id);

                    return (
                        <div
                            key={movie.id}
                            className="coming-soon-card glass animate-fadeInUp"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="movie-backdrop" style={{ backgroundImage: `url(${movie.backdrop})` }}>
                                <div className="backdrop-overlay"></div>
                            </div>

                            <div className="card-content">
                                <div className="movie-poster-col">
                                    <img src={movie.poster} alt={movie.title} className="movie-poster" />
                                    {movie.trailer && (
                                        <button className="trailer-btn">
                                            ▶ Watch Trailer
                                        </button>
                                    )}
                                </div>

                                <div className="movie-info-col">
                                    <div className="movie-badges">
                                        {movie.genre.map(g => (
                                            <span key={g} className="badge">{g}</span>
                                        ))}
                                    </div>

                                    <h2 className="movie-title">{movie.title}</h2>

                                    <div className="movie-meta">
                                        <span className="meta-item">
                                            <Calendar size={16} />
                                            {formatDate(movie.releaseDate)}
                                        </span>
                                        <span className="meta-item">
                                            <Clock size={16} />
                                            {daysLeft > 0 ? `${daysLeft} days to go` : 'Releasing soon!'}
                                        </span>
                                    </div>

                                    <p className="movie-synopsis">{movie.synopsis}</p>

                                    <div className="movie-crew">
                                        <div className="crew-item">
                                            <span className="label">Director</span>
                                            <span className="value">{movie.director}</span>
                                        </div>
                                        <div className="crew-item">
                                            <span className="label">Starring</span>
                                            <span className="value">{movie.cast.join(', ')}</span>
                                        </div>
                                    </div>

                                    <button
                                        className={`notify-btn ${isNotified ? 'active' : ''}`}
                                        onClick={() => toggleNotification(movie.id)}
                                    >
                                        {isNotified ? (
                                            <>
                                                <BellOff size={18} />
                                                Remove Reminder
                                            </>
                                        ) : (
                                            <>
                                                <Bell size={18} />
                                                Notify Me
                                            </>
                                        )}
                                    </button>
                                </div>

                                <div className="countdown-col">
                                    <div className="countdown-box">
                                        <span className="countdown-number">{daysLeft}</span>
                                        <span className="countdown-label">Days Left</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ComingSoon;
