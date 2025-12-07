import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, Film } from 'lucide-react';
import { movies } from '../../data/movies';
import './SearchModal.css';

const SearchModal = ({ isOpen, onClose }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const inputRef = useRef(null);
    const navigate = useNavigate();

    const recentSearches = ['Interstellar', 'Dune', 'Action Movies'];
    const trending = ['Sci-Fi Movies', 'New Releases', 'IMAX Shows'];

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    useEffect(() => {
        if (query.trim()) {
            const filtered = movies.filter(movie =>
                movie.title.toLowerCase().includes(query.toLowerCase()) ||
                movie.genre.some(g => g.toLowerCase().includes(query.toLowerCase()))
            ).slice(0, 5);
            setResults(filtered);
        } else {
            setResults([]);
        }
    }, [query]);

    const handleSelect = (movieId) => {
        onClose();
        setQuery('');
        navigate(`/movie/${movieId}`);
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="search-modal-overlay" onClick={onClose}>
            <div
                className="search-modal glass animate-fadeInDown"
                onClick={e => e.stopPropagation()}
                onKeyDown={handleKeyDown}
            >
                {/* Search Input */}
                <div className="search-input-wrapper">
                    <Search size={20} className="search-icon" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search movies, genres, theaters..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                        <button className="clear-btn" onClick={() => setQuery('')}>
                            <X size={18} />
                        </button>
                    )}
                    <button className="close-modal-btn" onClick={onClose}>
                        ESC
                    </button>
                </div>

                {/* Results */}
                <div className="search-content">
                    {results.length > 0 ? (
                        <div className="search-results">
                            <h4>Movies</h4>
                            {results.map(movie => (
                                <button
                                    key={movie.id}
                                    className="search-result-item"
                                    onClick={() => handleSelect(movie.id)}
                                >
                                    <img src={movie.poster} alt={movie.title} />
                                    <div className="result-info">
                                        <strong>{movie.title}</strong>
                                        <span>{movie.genre.join(' • ')} • {movie.releaseYear}</span>
                                    </div>
                                    <span className="result-price">From ₹{movie.price.standard}</span>
                                </button>
                            ))}
                        </div>
                    ) : query ? (
                        <div className="no-results">
                            <Film size={32} />
                            <p>No movies found for "{query}"</p>
                        </div>
                    ) : (
                        <>
                            {/* Recent Searches */}
                            <div className="search-section">
                                <h4>
                                    <Clock size={16} />
                                    Recent Searches
                                </h4>
                                <div className="search-tags">
                                    {recentSearches.map(term => (
                                        <button
                                            key={term}
                                            className="search-tag"
                                            onClick={() => setQuery(term)}
                                        >
                                            {term}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Trending */}
                            <div className="search-section">
                                <h4>
                                    <TrendingUp size={16} />
                                    Trending
                                </h4>
                                <div className="search-tags">
                                    {trending.map(term => (
                                        <button
                                            key={term}
                                            className="search-tag trending"
                                            onClick={() => setQuery(term)}
                                        >
                                            {term}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Links */}
                            <div className="quick-links">
                                <Link to="/movies" onClick={onClose}>Browse All Movies</Link>
                                <Link to="/coming-soon" onClick={onClose}>Coming Soon</Link>
                                <Link to="/offers" onClick={onClose}>Current Offers</Link>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SearchModal;
