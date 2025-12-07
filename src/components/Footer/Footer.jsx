import { Link } from 'react-router-dom';
import { Film, Facebook, Twitter, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react';
import './Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    const footerLinks = {
        movies: [
            { label: 'Now Showing', path: '/movies' },
            { label: 'Coming Soon', path: '/coming-soon' },
            { label: 'Top Rated', path: '/top-rated' },
            { label: 'New Releases', path: '/new-releases' },
        ],
        help: [
            { label: 'FAQ', path: '/faq' },
            { label: 'Contact Us', path: '/contact' },
            { label: 'Refund Policy', path: '/refund' },
            { label: 'Terms of Service', path: '/terms' },
        ],
        company: [
            { label: 'About Us', path: '/about' },
            { label: 'Careers', path: '/careers' },
            { label: 'Partner with Us', path: '/partners' },
            { label: 'Press', path: '/press' },
        ],
    };

    const socialLinks = [
        { icon: Facebook, href: '#', label: 'Facebook' },
        { icon: Twitter, href: '#', label: 'Twitter' },
        { icon: Instagram, href: '#', label: 'Instagram' },
        { icon: Youtube, href: '#', label: 'YouTube' },
    ];

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    {/* Brand */}
                    <div className="footer-brand">
                        <Link to="/" className="footer-logo">
                            <div className="logo-icon">
                                <Film size={24} />
                            </div>
                            <span className="logo-text">
                                Cine<span className="gradient-text">Verse</span>
                            </span>
                        </Link>
                        <p className="footer-description">
                            Experience movies like never before. Book your tickets for the latest blockbusters with premium seats and immersive experiences.
                        </p>

                        {/* Social Links */}
                        <div className="social-links">
                            {socialLinks.map((social) => (
                                <a
                                    key={social.label}
                                    href={social.href}
                                    className="social-link"
                                    aria-label={social.label}
                                >
                                    <social.icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links */}
                    <div className="footer-links-group">
                        <div className="footer-links">
                            <h4 className="footer-links-title">Movies</h4>
                            <ul>
                                {footerLinks.movies.map((link) => (
                                    <li key={link.label}>
                                        <Link to={link.path}>{link.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="footer-links">
                            <h4 className="footer-links-title">Help</h4>
                            <ul>
                                {footerLinks.help.map((link) => (
                                    <li key={link.label}>
                                        <Link to={link.path}>{link.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="footer-links">
                            <h4 className="footer-links-title">Company</h4>
                            <ul>
                                {footerLinks.company.map((link) => (
                                    <li key={link.label}>
                                        <Link to={link.path}>{link.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="footer-contact">
                        <h4 className="footer-links-title">Contact Us</h4>
                        <div className="contact-info">
                            <a href="mailto:support@cineverse.com" className="contact-item">
                                <Mail size={16} />
                                support@cineverse.com
                            </a>
                            <a href="tel:+1234567890" className="contact-item">
                                <Phone size={16} />
                                +1 (234) 567-890
                            </a>
                            <span className="contact-item">
                                <MapPin size={16} />
                                123 Cinema Street, Hollywood
                            </span>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="footer-bottom">
                    <p className="copyright">
                        © {currentYear} CineVerse. All rights reserved.
                    </p>
                    <div className="footer-bottom-links">
                        <Link to="/privacy">Privacy Policy</Link>
                        <Link to="/terms">Terms of Use</Link>
                        <Link to="/cookies">Cookie Policy</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
