import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X, Loader } from 'lucide-react';
import MovieCard from '../../components/MovieCard/MovieCard';
import { moviesAPI } from '../../services/api';
import './Movies.css';

const Movies = () => {
    const [movies, setMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGenres, setSelectedGenres] = useState([]);
    const [sortBy, setSortBy] = useState('default');
    const [showFilters, setShowFilters] = useState(false);

    const genres = ['Sci-Fi', 'Action', 'Drama', 'Thriller', 'Romance', 'Horror', 'Adventure', 'Crime', 'Spy', 'Mystery'];

    useEffect(() => {
        loadMovies();
    }, []);

    const loadMovies = async () => {
        try {
            setIsLoading(true);
            const { movies: data } = await moviesAPI.getAll();
            setMovies(data);
        } catch (error) {
            console.error('Failed to load movies:', error);
            // Fallback to empty array
            setMovies([]);
        } finally {
            setIsLoading(false);
        }
    };

    const toggleGenre = (genre) => {
        if (selectedGenres.includes(genre)) {
            setSelectedGenres(selectedGenres.filter(g => g !== genre));
        } else {
            setSelectedGenres([...selectedGenres, genre]);
        }
    };

    const clearFilters = () => {
        setSelectedGenres([]);
        setSearchQuery('');
        setSortBy('default');
    };

    let filteredMovies = movies.filter(movie => {
        const matchesSearch = movie.title.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesGenre = selectedGenres.length === 0 ||
            movie.genre.some(g => selectedGenres.includes(g));
        return matchesSearch && matchesGenre;
    });

    // Sort movies
    switch (sortBy) {
        case 'rating':
            filteredMovies = [...filteredMovies].sort((a, b) => b.rating - a.rating);
            break;
        case 'price-low':
            filteredMovies = [...filteredMovies].sort((a, b) => a.price.standard - b.price.standard);
            break;
        case 'price-high':
            filteredMovies = [...filteredMovies].sort((a, b) => b.price.standard - a.price.standard);
            break;
        default:
            break;
    }

    if (isLoading) {
        return (
            <div className="movies-page">
                <div className="loading-screen">
                    <div className="loading-spinner"></div>
                    <p>Loading movies...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="movies-page">
            {/* Header */}
            <header className="movies-header">
                <div className="container">
                    <div className="header-content">
                        <div>
                            <h1 className="page-title">
                                All <span className="gradient-text">Movies</span>
                            </h1>
                            <p className="page-subtitle">{filteredMovies.length} movies available</p>
                        </div>

                        <div className="header-actions">
                            <div className="search-box glass">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search movies..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                {searchQuery && (
                                    <button className="clear-btn" onClick={() => setSearchQuery('')}>
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            <button
                                className={`filter-toggle-btn glass ${showFilters ? 'active' : ''}`}
                                onClick={() => setShowFilters(!showFilters)}
                            >
                                <SlidersHorizontal size={18} />
                                Filters
                                {selectedGenres.length > 0 && (
                                    <span className="filter-badge">{selectedGenres.length}</span>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Filters Panel */}
                    <div className={`filters-panel glass ${showFilters ? 'open' : ''}`}>
                        <div className="filters-content">
                            <div className="filter-group">
                                <h3>Genres</h3>
                                <div className="genre-tags">
                                    {genres.map(genre => (
                                        <button
                                            key={genre}
                                            className={`genre-tag ${selectedGenres.includes(genre) ? 'active' : ''}`}
                                            onClick={() => toggleGenre(genre)}
                                        >
                                            {genre}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="filter-group">
                                <h3>Sort By</h3>
                                <div className="sort-options">
                                    <button
                                        className={`sort-btn ${sortBy === 'default' ? 'active' : ''}`}
                                        onClick={() => setSortBy('default')}
                                    >
                                        Default
                                    </button>
                                    <button
                                        className={`sort-btn ${sortBy === 'rating' ? 'active' : ''}`}
                                        onClick={() => setSortBy('rating')}
                                    >
                                        Rating
                                    </button>
                                    <button
                                        className={`sort-btn ${sortBy === 'price-low' ? 'active' : ''}`}
                                        onClick={() => setSortBy('price-low')}
                                    >
                                        Price: Low to High
                                    </button>
                                    <button
                                        className={`sort-btn ${sortBy === 'price-high' ? 'active' : ''}`}
                                        onClick={() => setSortBy('price-high')}
                                    >
                                        Price: High to Low
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button className="clear-filters-btn" onClick={clearFilters}>
                            Clear All Filters
                        </button>
                    </div>
                </div>
            </header>

            {/* Movies Grid */}
            <main className="movies-main">
                <div className="container">
                    {filteredMovies.length > 0 ? (
                        <div className="movies-grid">
                            {filteredMovies.map((movie, index) => (
                                <MovieCard key={movie.id} movie={movie} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="no-results">
                            <h3>No movies found</h3>
                            <p>Try adjusting your search or filters</p>
                            <button className="btn btn-primary" onClick={clearFilters}>
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Movies;
