import Hero from '../../components/Hero/Hero';
import MovieGrid from '../../components/MovieGrid/MovieGrid';
import './Home.css';

const Home = () => {
    return (
        <div className="home-page">
            <Hero />
            <MovieGrid />

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-subtitle">Why Choose Us</span>
                        <h2 className="section-title">
                            The <span className="gradient-text">CineVerse</span> Experience
                        </h2>
                    </div>

                    <div className="features-grid">
                        <div className="feature-card glass animate-fadeInUp">
                            <div className="feature-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="2" y="4" width="20" height="16" rx="2" />
                                    <path d="M2 8h20" />
                                    <path d="M9 4v4" />
                                    <path d="M15 4v4" />
                                </svg>
                            </div>
                            <h3>Premium Screens</h3>
                            <p>Experience movies in stunning 4K IMAX with Dolby Atmos surround sound</p>
                        </div>

                        <div className="feature-card glass animate-fadeInUp delay-100">
                            <div className="feature-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </div>
                            <h3>Personalized</h3>
                            <p>Get recommendations based on your favorite genres and viewing history</p>
                        </div>

                        <div className="feature-card glass animate-fadeInUp delay-200">
                            <div className="feature-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                            </div>
                            <h3>Secure Booking</h3>
                            <p>Your payments are protected with industry-leading encryption</p>
                        </div>

                        <div className="feature-card glass animate-fadeInUp delay-300">
                            <div className="feature-icon">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                            </div>
                            <h3>Instant Tickets</h3>
                            <p>Receive your e-tickets instantly after booking - no waiting required</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content glass">
                        <div className="cta-text">
                            <h2>Ready for the Ultimate Cinema Experience?</h2>
                            <p>Join millions of movie lovers who book with CineVerse every day</p>
                        </div>
                        <a href="/movies" className="btn btn-primary">
                            Explore Movies
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
