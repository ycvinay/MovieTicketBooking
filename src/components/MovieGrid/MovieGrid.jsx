import { useState, useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import MovieCard from '../MovieCard/MovieCard';
import { moviesAPI } from '../../services/api';
import './MovieGrid.css';

const MovieGrid = () => {
    const [activeFilter, setActiveFilter] = useState('all');
    const [movies, setMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    const filters = [
        { id: 'all', label: 'All Movies' },
        { id: 'action', label: 'Action' },
        { id: 'sci-fi', label: 'Sci-Fi' },
        { id: 'thriller', label: 'Thriller' },
        { id: 'drama', label: 'Drama' },
    ];

    useEffect(() => {
        loadMovies();
    }, []);

    const loadMovies = async () => {
        try {
            setIsLoading(true);
            const { movies: data } = await moviesAPI.getAll({ nowShowing: 'true' });
            setMovies(data);
        } catch (error) {
            console.error('Failed to load movies:', error);
            setMovies([]);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredMovies = activeFilter === 'all'
        ? movies
        : movies.filter(movie =>
            movie.genre.some(g => g.toLowerCase().includes(activeFilter.toLowerCase()))
        );

    return (
        <section className="movie-grid-section">
            <div className="container">
                {/* Section Header */}
                <div className="section-header">
                    <div className="section-title-group">
                        <span className="section-subtitle">Explore</span>
                        <h2 className="section-title">
                            Now <span className="gradient-text">Showing</span>
                        </h2>
                    </div>

                    <a href="/movies" className="view-all-link">
                        View All
                        <ChevronRight size={18} />
                    </a>
                </div>

                {/* Filters */}
                <div className="movie-filters">
                    {filters.map((filter) => (
                        <button
                            key={filter.id}
                            className={`filter-btn ${activeFilter === filter.id ? 'active' : ''}`}
                            onClick={() => setActiveFilter(filter.id)}
                        >
                            {filter.label}
                        </button>
                    ))}
                </div>

                {/* Movie Grid */}
                {isLoading ? (
                    <div className="loading-grid">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="movie-card-skeleton glass"></div>
                        ))}
                    </div>
                ) : (
                    <div className="movie-grid">
                        {filteredMovies.map((movie, index) => (
                            <MovieCard key={movie.id} movie={movie} index={index} />
                        ))}
                    </div>
                )}

                {!isLoading && filteredMovies.length === 0 && (
                    <div className="no-movies">
                        <p>No movies found in this category.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default MovieGrid;
