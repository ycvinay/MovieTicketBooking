import { Link, useLocation } from 'react-router-dom';
import { Film, Search, User, Menu, X, Heart, LogOut, ChevronDown, Shield, LayoutDashboard } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import SearchModal from '../SearchModal/SearchModal';
import './Navbar.css';

const Navbar = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const location = useLocation();
    const userMenuRef = useRef(null);

    const { user, isAuthenticated, logout } = useAuth();

    const navLinks = [
        { path: '/', label: 'Home' },
        { path: '/movies', label: 'Movies' },
        { path: '/coming-soon', label: 'Coming Soon' },
        { path: '/offers', label: 'Offers' },
    ];

    const isActive = (path) => location.pathname === path;

    // Close user menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setIsUserMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Close menus on route change
    useEffect(() => {
        setIsMenuOpen(false);
        setIsSearchOpen(false);
        setIsUserMenuOpen(false);
    }, [location.pathname]);

    const handleLogout = () => {
        logout();
        setIsUserMenuOpen(false);
    };

    return (
        <nav className="navbar glass">
            <div className="navbar-container container">
                {/* Logo */}
                <Link to="/" className="navbar-logo">
                    <div className="logo-icon">
                        <Film size={28} />
                    </div>
                    <span className="logo-text">
                        Cine<span className="gradient-text">Verse</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <ul className="navbar-links">
                    {navLinks.map((link) => (
                        <li key={link.path}>
                            <Link
                                to={link.path}
                                className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
                            >
                                {link.label}
                                {isActive(link.path) && <span className="nav-indicator"></span>}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Right Actions */}
                <div className="navbar-actions">
                    <button
                        className="nav-action-btn"
                        onClick={() => setIsSearchOpen(!isSearchOpen)}
                        aria-label="Search movies"
                    >
                        <Search size={20} />
                    </button>

                    {isAuthenticated ? (
                        <div className="user-menu-wrapper" ref={userMenuRef}>
                            <button
                                className="user-menu-trigger"
                                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                            >
                                <div className="user-avatar">
                                    {user?.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="user-name">{user?.name?.split(' ')[0]}</span>
                                <ChevronDown size={16} className={isUserMenuOpen ? 'rotate' : ''} />
                            </button>

                            {isUserMenuOpen && (
                                <div className="user-dropdown glass animate-fadeInDown">
                                    <div className="dropdown-header">
                                        <div className="user-avatar large">
                                            {user?.name?.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <strong>{user?.name}</strong>
                                            <span>{user?.email}</span>
                                            {user?.role === 'admin' && (
                                                <span className="admin-badge">
                                                    <Shield size={12} />
                                                    Admin
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="dropdown-divider"></div>

                                    {/* Admin Link - Only for admins */}
                                    {user?.role === 'admin' && (
                                        <>
                                            <Link to="/admin" className="dropdown-item admin-link">
                                                <LayoutDashboard size={18} />
                                                Admin Dashboard
                                            </Link>
                                            <div className="dropdown-divider"></div>
                                        </>
                                    )}

                                    <Link to="/profile" className="dropdown-item">
                                        <User size={18} />
                                        My Profile
                                    </Link>
                                    <Link to="/profile?tab=bookings" className="dropdown-item">
                                        <Film size={18} />
                                        My Bookings
                                    </Link>
                                    <Link to="/profile?tab=favorites" className="dropdown-item">
                                        <Heart size={18} />
                                        Favorites
                                    </Link>

                                    <div className="dropdown-divider"></div>

                                    <button className="dropdown-item logout" onClick={handleLogout}>
                                        <LogOut size={18} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="nav-action-btn login-btn">
                            <User size={20} />
                            <span>Login</span>
                        </Link>
                    )}

                    <button
                        className="mobile-menu-btn"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                        aria-label="Toggle menu"
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {/* Search Modal */}
                <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

                {/* Mobile Menu */}
                <div className={`mobile-menu glass ${isMenuOpen ? 'open' : ''}`}>
                    <ul className="mobile-menu-links">
                        {navLinks.map((link, index) => (
                            <li
                                key={link.path}
                                className="animate-fadeInUp"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                <Link
                                    to={link.path}
                                    className={`mobile-nav-link ${isActive(link.path) ? 'active' : ''}`}
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>

                    <div className="mobile-menu-footer">
                        {isAuthenticated ? (
                            <>
                                <Link to="/profile" className="mobile-user-info" onClick={() => setIsMenuOpen(false)}>
                                    <div className="user-avatar">
                                        {user?.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>{user?.name}</strong>
                                        <span>{user?.email}</span>
                                        {user?.role === 'admin' && (
                                            <span className="admin-badge mobile">
                                                <Shield size={10} />
                                                Admin
                                            </span>
                                        )}
                                    </div>
                                </Link>
                                {user?.role === 'admin' && (
                                    <Link to="/admin" className="btn btn-primary mobile-admin-btn" onClick={() => setIsMenuOpen(false)}>
                                        <LayoutDashboard size={18} />
                                        Admin Dashboard
                                    </Link>
                                )}
                                <button className="btn btn-secondary mobile-logout" onClick={handleLogout}>
                                    <LogOut size={18} />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <div className="mobile-auth-buttons">
                                <Link to="/login" className="btn btn-secondary" onClick={() => setIsMenuOpen(false)}>
                                    Sign In
                                </Link>
                                <Link to="/register" className="btn btn-primary" onClick={() => setIsMenuOpen(false)}>
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
