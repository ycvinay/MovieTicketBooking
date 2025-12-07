import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Play, Star, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { moviesAPI } from '../../services/api';
import './Hero.css';

const Hero = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [isAutoPlaying, setIsAutoPlaying] = useState(true);
    const [featuredMovies, setFeaturedMovies] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadFeaturedMovies();
    }, []);

    const loadFeaturedMovies = async () => {
        try {
            const { movies } = await moviesAPI.getAll({ featured: 'true' });
            setFeaturedMovies(movies.length > 0 ? movies : []);
        } catch (error) {
            console.error('Failed to load featured movies:', error);
            setFeaturedMovies([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!isAutoPlaying || featuredMovies.length === 0) return;

        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % featuredMovies.length);
        }, 6000);

        return () => clearInterval(timer);
    }, [isAutoPlaying, featuredMovies.length]);

    const nextSlide = () => {
        setIsAutoPlaying(false);
        setCurrentSlide((prev) => (prev + 1) % featuredMovies.length);
    };

    const prevSlide = () => {
        setIsAutoPlaying(false);
        setCurrentSlide((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length);
    };

    const goToSlide = (index) => {
        setIsAutoPlaying(false);
        setCurrentSlide(index);
    };

    if (isLoading || featuredMovies.length === 0) {
        return (
            <section className="hero hero-loading">
                <div className="hero-loading-content">
                    <div className="loading-spinner"></div>
                    <p>Loading featured movies...</p>
                </div>
            </section>
        );
    }

    const currentMovie = featuredMovies[currentSlide];

    return (
        <section className="hero">
            {/* Background Slides */}
            <div className="hero-backgrounds">
                {featuredMovies.map((movie, index) => (
                    <div
                        key={movie.id}
                        className={`hero-background ${index === currentSlide ? 'active' : ''}`}
                        style={{ backgroundImage: `url(${movie.backdrop_url || movie.backdrop})` }}
                    >
                        <div className="hero-overlay"></div>
                    </div>
                ))}
            </div>

            {/* Content */}
            <div className="hero-content container">
                <div className="hero-info animate-fadeInUp">
                    <div className="hero-badges">
                        {currentMovie.genre.map((g) => (
                            <span key={g} className="hero-badge">{g}</span>
                        ))}
                        <span className="hero-badge featured">
                            <Star size={12} fill="currentColor" />Featured
                        </span>
                    </div>

                    <h1 className="hero-title">{currentMovie.title}</h1>

                    <div className="hero-meta">
                        <span className="meta-item rating">
                            <Star size={16} fill="var(--color-gold)" stroke="var(--color-gold)" />
                            {currentMovie.rating}/10
                        </span>
                        <span className="meta-item">
                            <Clock size={16} />
                            {currentMovie.duration}
                        </span>
                        <span className="meta-item">{currentMovie.language}</span>
                        <span className="meta-item certificate">{currentMovie.certificate}</span>
                    </div>

                    <p className="hero-synopsis">{currentMovie.synopsis}</p>

                    <div className="hero-actions">
                        <Link to={`/movie/${currentMovie.id}`} className="btn btn-primary">
                            Book Tickets
                        </Link>
                        <button className="btn btn-secondary">
                            <Play size={18} fill="currentColor" />
                            Watch Trailer
                        </button>
                    </div>
                </div>

                {/* Movie Poster */}
                <div className="hero-poster animate-fadeInUp delay-200">
                    <div className="poster-wrapper">
                        <img
                            src={currentMovie.poster_url || currentMovie.poster}
                            alt={currentMovie.title}
                            className="poster-image"
                        />
                        <div className="poster-glow"></div>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <div className="hero-nav">
                <button className="nav-arrow prev" onClick={prevSlide} aria-label="Previous movie">
                    <ChevronLeft size={24} />
                </button>

                <div className="hero-dots">
                    {featuredMovies.map((_, index) => (
                        <button
                            key={index}
                            className={`hero-dot ${index === currentSlide ? 'active' : ''}`}
                            onClick={() => goToSlide(index)}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>

                <button className="nav-arrow next" onClick={nextSlide} aria-label="Next movie">
                    <ChevronRight size={24} />
                </button>
            </div>

            {/* Progress Bar */}
            <div className="hero-progress">
                <div
                    className="progress-bar"
                    style={{
                        animationDuration: isAutoPlaying ? '6s' : '0s',
                        animationPlayState: isAutoPlaying ? 'running' : 'paused'
                    }}
                    key={currentSlide}
                ></div>
            </div>
        </section>
    );
};

export default Hero;
