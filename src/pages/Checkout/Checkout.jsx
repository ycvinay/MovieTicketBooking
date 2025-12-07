import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    CreditCard,
    Wallet,
    Smartphone,
    Building2,
    Shield,
    Check,
    Download,
    Share2,
    Film,
    MapPin,
    Calendar,
    Clock,
    Ticket,
    UtensilsCrossed,
    Tag,
    X,
    AlertCircle
} from 'lucide-react';
import { moviesAPI, theatersAPI, bookingsAPI, promoAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import FoodSelection from '../../components/FoodSelection/FoodSelection';
import './Checkout.css';

const Checkout = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isAuthenticated, user } = useAuth();
    const toast = useToast();

    const [movie, setMovie] = useState(null);
    const [theater, setTheater] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [bookingCode, setBookingCode] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    // Food & Promo state
    const [showFoodModal, setShowFoodModal] = useState(false);
    const [selectedFood, setSelectedFood] = useState([]);
    const [promoCode, setPromoCode] = useState('');
    const [appliedPromo, setAppliedPromo] = useState(null);
    const [promoError, setPromoError] = useState('');

    const seats = searchParams.get('seats')?.split(',') || [];
    const total = parseInt(searchParams.get('total')) || 0;
    const theaterId = searchParams.get('theater');
    const showtime = searchParams.get('showtime');
    const showtimeId = searchParams.get('showtimeId');
    const date = searchParams.get('date');

    useEffect(() => {
        loadData();
    }, [id, theaterId]);

    useEffect(() => {
        // Redirect to login if not authenticated
        if (!isLoading && !isAuthenticated) {
            toast.info('Please login to complete your booking');
            navigate('/login', { state: { from: { pathname: window.location.pathname + window.location.search } } });
        }
    }, [isLoading, isAuthenticated, navigate, toast]);

    const loadData = async () => {
        try {
            setIsLoading(true);

            // Fetch movie details
            const { movie: movieData } = await moviesAPI.getById(id);
            setMovie(movieData);

            // Fetch theater details
            const { theaters } = await theatersAPI.getAll();
            const theaterData = theaters.find(t => t.id === parseInt(theaterId));
            setTheater(theaterData);

        } catch (error) {
            console.error('Failed to load data:', error);
            setError('Failed to load checkout details');
        } finally {
            setIsLoading(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const paymentMethods = [
        { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
        { id: 'upi', label: 'UPI', icon: Smartphone },
        { id: 'wallet', label: 'Digital Wallet', icon: Wallet },
        { id: 'netbanking', label: 'Net Banking', icon: Building2 },
    ];

    const foodTotal = selectedFood.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const subtotal = total + foodTotal;
    const discount = appliedPromo?.discount || 0;
    const convenienceFee = Math.round(subtotal * 0.05);
    const gst = Math.round(subtotal * 0.18);
    const grandTotal = subtotal - discount + convenienceFee + gst;

    const handleApplyPromo = async () => {
        if (!promoCode.trim()) return;

        try {
            const result = await promoAPI.validate(promoCode.toUpperCase(), subtotal);
            if (result.valid) {
                setAppliedPromo(result);
                setPromoError('');
                toast.success(`Promo applied! You save ₹${result.discount}`);
            } else {
                setPromoError(result.error);
                setAppliedPromo(null);
            }
        } catch (error) {
            setPromoError('Failed to validate promo code');
            setAppliedPromo(null);
        }
    };

    const handleRemovePromo = () => {
        setAppliedPromo(null);
        setPromoCode('');
        setPromoError('');
    };

    const handlePayment = async () => {
        if (!isAuthenticated) {
            toast.error('Please login to complete booking');
            navigate('/login');
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            // Create booking in database
            const bookingData = {
                movieId: parseInt(id),
                theaterId: parseInt(theaterId),
                showtimeId: parseInt(showtimeId),
                showDate: date,
                showTime: showtime,
                seats: seats,
                ticketCount: seats.length,
                subtotal: subtotal,
                convenienceFee: convenienceFee,
                gst: gst,
                discount: discount,
                promoCode: appliedPromo?.promo?.code || null,
                totalAmount: grandTotal,
                paymentMethod: paymentMethod,
                foodItems: selectedFood.length > 0 ? selectedFood : null
            };

            const { booking } = await bookingsAPI.create(bookingData);

            setBookingCode(booking.booking_code);
            setIsConfirmed(true);
            toast.success('Booking confirmed! Enjoy your movie!');

        } catch (error) {
            console.error('Booking failed:', error);

            if (error.message.includes('already booked')) {
                setError('Some seats have been booked by another user. Please go back and select different seats.');
                toast.error('Seats no longer available');
            } else {
                setError(error.message || 'Booking failed. Please try again.');
                toast.error('Booking failed. Please try again.');
            }
        } finally {
            setIsProcessing(false);
        }
    };

    if (isLoading) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Loading checkout...</p>
            </div>
        );
    }

    if (!movie || !theater) {
        return (
            <div className="checkout-page">
                <div className="error-screen">
                    <AlertCircle size={48} />
                    <h2>Something went wrong</h2>
                    <p>Failed to load checkout details</p>
                    <Link to="/" className="btn btn-primary">Go Home</Link>
                </div>
            </div>
        );
    }

    // Get poster URL (support both API and local format)
    const posterUrl = movie.poster_url || movie.poster;

    // Success Screen
    if (isConfirmed) {
        return (
            <div className="checkout-page">
                <div className="success-screen">
                    <div className="success-content animate-scaleIn">
                        <div className="success-icon">
                            <Check size={48} />
                        </div>
                        <h1>Booking Confirmed!</h1>
                        <p className="success-subtitle">Your tickets have been booked successfully</p>

                        <div className="ticket-card glass">
                            <div className="ticket-header">
                                <Film size={24} />
                                <span>CineVerse</span>
                            </div>

                            <div className="ticket-movie-info">
                                <img src={posterUrl} alt={movie.title} className="ticket-poster" />
                                <div>
                                    <h2 className="ticket-movie-title">{movie.title}</h2>
                                    <p className="ticket-genre">{movie.genre.join(' • ')}</p>
                                </div>
                            </div>

                            <div className="ticket-details">
                                <div className="ticket-detail">
                                    <MapPin size={16} />
                                    <div>
                                        <span className="detail-label">Theater</span>
                                        <span className="detail-value">{theater.name}</span>
                                    </div>
                                </div>
                                <div className="ticket-detail">
                                    <Calendar size={16} />
                                    <div>
                                        <span className="detail-label">Date</span>
                                        <span className="detail-value">{formatDate(date)}</span>
                                    </div>
                                </div>
                                <div className="ticket-detail">
                                    <Clock size={16} />
                                    <div>
                                        <span className="detail-label">Time</span>
                                        <span className="detail-value">{showtime}</span>
                                    </div>
                                </div>
                                <div className="ticket-detail">
                                    <Ticket size={16} />
                                    <div>
                                        <span className="detail-label">Seats</span>
                                        <span className="detail-value">{seats.join(', ')}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="ticket-barcode">
                                <div className="barcode"></div>
                                <span className="booking-id">{bookingCode}</span>
                            </div>

                            <div className="ticket-footer">
                                <span className="ticket-total">Total Paid: ₹{grandTotal}</span>
                            </div>
                        </div>

                        <div className="success-actions">
                            <button className="btn btn-secondary">
                                <Download size={18} />
                                Download Ticket
                            </button>
                            <button className="btn btn-secondary">
                                <Share2 size={18} />
                                Share
                            </button>
                        </div>

                        <Link to="/" className="btn btn-primary back-home-btn">
                            Back to Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="checkout-page">
            {/* Header */}
            <header className="checkout-header glass">
                <div className="container checkout-header-content">
                    <Link to={`/seats/${id}?theater=${theaterId}&showtime=${encodeURIComponent(showtime)}&date=${date}&showtimeId=${showtimeId}`} className="back-btn">
                        <ChevronLeft size={20} />
                        Back
                    </Link>
                    <h1>Checkout</h1>
                    <div className="secure-badge">
                        <Shield size={16} />
                        Secure Payment
                    </div>
                </div>
            </header>

            {/* Error Banner */}
            {error && (
                <div className="error-banner container">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                    <button onClick={() => setError(null)}><X size={16} /></button>
                </div>
            )}

            {/* Main Content */}
            <main className="checkout-main container">
                <div className="checkout-grid">
                    {/* Left Column - Payment */}
                    <div className="payment-section">
                        {/* Booking Summary */}
                        <div className="booking-summary glass">
                            <div className="summary-movie">
                                <img src={posterUrl} alt={movie.title} />
                                <div className="summary-info">
                                    <h3>{movie.title}</h3>
                                    <p>{movie.genre.join(' • ')}</p>
                                    <div className="summary-details">
                                        <span><MapPin size={14} /> {theater.name}</span>
                                        <span><Calendar size={14} /> {formatDate(date)}</span>
                                        <span><Clock size={14} /> {showtime}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="summary-seats">
                                <strong>Seats:</strong> {seats.join(', ')}
                            </div>
                        </div>

                        {/* Payment Methods */}
                        <div className="payment-methods glass">
                            <h2>Payment Method</h2>
                            <div className="methods-grid">
                                {paymentMethods.map((method) => (
                                    <button
                                        key={method.id}
                                        className={`method-card ${paymentMethod === method.id ? 'selected' : ''}`}
                                        onClick={() => setPaymentMethod(method.id)}
                                    >
                                        <method.icon size={24} />
                                        <span>{method.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Card Details (if card selected) */}
                        {paymentMethod === 'card' && (
                            <div className="card-details glass animate-fadeIn">
                                <h3>Card Details</h3>
                                <div className="card-form">
                                    <div className="form-group">
                                        <label>Card Number</label>
                                        <input
                                            type="text"
                                            placeholder="1234 5678 9012 3456"
                                            maxLength={19}
                                        />
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Expiry Date</label>
                                            <input
                                                type="text"
                                                placeholder="MM/YY"
                                                maxLength={5}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>CVV</label>
                                            <input
                                                type="text"
                                                placeholder="123"
                                                maxLength={3}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Cardholder Name</label>
                                        <input
                                            type="text"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* UPI Details */}
                        {paymentMethod === 'upi' && (
                            <div className="upi-details glass animate-fadeIn">
                                <h3>Enter UPI ID</h3>
                                <div className="form-group">
                                    <input
                                        type="text"
                                        placeholder="yourname@upi"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Order Summary */}
                    <div className="order-summary glass">
                        <h2>Order Summary</h2>

                        {/* Food Section */}
                        <div className="food-section">
                            <button
                                className="add-food-btn"
                                onClick={() => setShowFoodModal(true)}
                            >
                                <UtensilsCrossed size={18} />
                                Add Food & Beverages
                            </button>

                            {selectedFood.length > 0 && (
                                <div className="food-items-list">
                                    {selectedFood.map(item => (
                                        <div key={item.id} className="food-item-row">
                                            <span>{item.name} x{item.quantity}</span>
                                            <span>₹{item.price * item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Promo Code Section */}
                        <div className="promo-section">
                            {!appliedPromo ? (
                                <>
                                    <div className="promo-input-group">
                                        <Tag size={18} />
                                        <input
                                            type="text"
                                            placeholder="Enter promo code"
                                            value={promoCode}
                                            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                        />
                                        <button
                                            className="apply-promo-btn"
                                            onClick={handleApplyPromo}
                                            disabled={!promoCode.trim()}
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {promoError && <p className="promo-error">{promoError}</p>}
                                </>
                            ) : (
                                <div className="applied-promo">
                                    <div className="promo-info">
                                        <Tag size={18} />
                                        <div>
                                            <strong>{appliedPromo.promo.code}</strong>
                                            <span>Save ₹{appliedPromo.discount}</span>
                                        </div>
                                    </div>
                                    <button className="remove-promo" onClick={handleRemovePromo}>
                                        <X size={16} />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="price-breakdown">
                            <div className="price-row">
                                <span>Tickets ({seats.length})</span>
                                <span>₹{total}</span>
                            </div>
                            {foodTotal > 0 && (
                                <div className="price-row">
                                    <span>Food & Beverages</span>
                                    <span>₹{foodTotal}</span>
                                </div>
                            )}
                            {discount > 0 && (
                                <div className="price-row discount">
                                    <span>Discount</span>
                                    <span>-₹{discount}</span>
                                </div>
                            )}
                            <div className="price-row">
                                <span>Convenience Fee</span>
                                <span>₹{convenienceFee}</span>
                            </div>
                            <div className="price-row">
                                <span>GST (18%)</span>
                                <span>₹{gst}</span>
                            </div>
                            <div className="price-row total">
                                <span>Total</span>
                                <span>₹{grandTotal}</span>
                            </div>
                        </div>

                        <button
                            className={`pay-btn btn btn-primary ${isProcessing ? 'processing' : ''}`}
                            onClick={handlePayment}
                            disabled={isProcessing}
                        >
                            {isProcessing ? (
                                <>
                                    <div className="btn-spinner"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <CreditCard size={18} />
                                    Pay ₹{grandTotal}
                                </>
                            )}
                        </button>

                        <p className="payment-note">
                            <Shield size={14} />
                            Your payment is secured with 256-bit encryption
                        </p>
                    </div>
                </div>
            </main>

            {/* Food Selection Modal */}
            {showFoodModal && (
                <FoodSelection
                    onClose={() => setShowFoodModal(false)}
                    selectedItems={selectedFood}
                    onUpdateItems={setSelectedFood}
                />
            )}
        </div>
    );
};

export default Checkout;
