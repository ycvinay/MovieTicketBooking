import { Link } from 'react-router-dom';
import { Star, Clock, Play } from 'lucide-react';
import './MovieCard.css';

const MovieCard = ({ movie, index = 0 }) => {
    // Support both API format (poster_url) and local format (poster)
    const posterUrl = movie.poster_url || movie.poster;
    const isNowShowing = movie.is_now_showing || movie.nowShowing;

    return (
        <Link
            to={`/movie/${movie.id}`}
            className="movie-card animate-fadeInUp"
            style={{ animationDelay: `${index * 100}ms` }}
        >
            <div className="movie-card-poster">
                <img
                    src={posterUrl}
                    alt={movie.title}
                    loading="lazy"
                />
                <div className="movie-card-overlay">
                    <button className="play-btn" aria-label="Watch trailer">
                        <Play size={24} fill="white" />
                    </button>
                </div>

                {/* Rating Badge */}
                <div className="rating-badge">
                    <Star size={12} fill="var(--color-gold)" stroke="var(--color-gold)" />
                    <span>{movie.rating}</span>
                </div>

                {/* Now Showing Badge */}
                {isNowShowing && (
                    <div className="now-showing-badge">Now Showing</div>
                )}
            </div>

            <div className="movie-card-info">
                <h3 className="movie-card-title">{movie.title}</h3>

                <div className="movie-card-meta">
                    <span className="meta-genre">{movie.genre.slice(0, 2).join(' • ')}</span>
                    <span className="meta-duration">
                        <Clock size={12} />
                        {movie.duration}
                    </span>
                </div>

                <div className="movie-card-price">
                    <span className="price-label">From</span>
                    <span className="price-value">₹{movie.price?.standard || movie.price_standard}</span>
                </div>
            </div>
        </Link>
    );
};

export default MovieCard;
