import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ChevronLeft, Info, Minus, Plus, CreditCard, RefreshCw } from 'lucide-react';
import { moviesAPI, theatersAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import './SeatSelection.css';

const SeatSelection = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const toast = useToast();

    const [movie, setMovie] = useState(null);
    const [theater, setTheater] = useState(null);
    const [seats, setSeats] = useState([]);
    const [bookedSeats, setBookedSeats] = useState([]);
    const [selectedSeats, setSelectedSeats] = useState([]);
    const [ticketCounts, setTicketCounts] = useState({ standard: 0, premium: 0, vip: 0 });
    const [step, setStep] = useState('count');
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const theaterId = searchParams.get('theater');
    const showtime = searchParams.get('showtime');
    const showtimeId = searchParams.get('showtimeId');
    const date = searchParams.get('date');

    useEffect(() => {
        loadData();
    }, [id, theaterId, showtimeId]);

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

            // Fetch booked seats for this showtime
            if (showtimeId) {
                await loadBookedSeats();
            }

            // Generate seat map
            generateSeats(movieData);

        } catch (error) {
            console.error('Failed to load data:', error);
            toast.error('Failed to load seat information');
        } finally {
            setIsLoading(false);
        }
    };

    const loadBookedSeats = async () => {
        try {
            setIsRefreshing(true);
            const { bookedSeats: booked } = await theatersAPI.getSeats(showtimeId);
            setBookedSeats(booked || []);
        } catch (error) {
            console.error('Failed to load booked seats:', error);
            setBookedSeats([]);
        } finally {
            setIsRefreshing(false);
        }
    };

    const generateSeats = (movieData) => {
        if (!movieData) return;

        const rows = [];
        const rowLetters = 'ABCDEFGHIJ'.split('');
        const seatsPerRow = 14;

        for (let r = 0; r < 10; r++) {
            const rowSeats = [];
            const row = rowLetters[r];

            // Determine seat type based on row
            let type = 'standard';
            let price = movieData.price?.standard || 150;

            if (r < 2) {
                type = 'vip';
                price = movieData.price?.vip || 400;
            } else if (r < 5) {
                type = 'premium';
                price = movieData.price?.premium || 250;
            }

            for (let s = 1; s <= seatsPerRow; s++) {
                // Add aisle in the middle
                if (s === 8) {
                    rowSeats.push({ id: `${row}-aisle`, type: 'aisle', row, number: '' });
                }

                const seatId = `${row}${s}`;
                rowSeats.push({
                    id: seatId,
                    row,
                    number: s,
                    type,
                    price,
                    status: 'available'
                });
            }
            rows.push(rowSeats);
        }

        setSeats(rows);
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    };

    const updateTicketCount = (type, delta) => {
        setTicketCounts(prev => ({
            ...prev,
            [type]: Math.max(0, Math.min(10, prev[type] + delta))
        }));
    };

    const totalTickets = ticketCounts.standard + ticketCounts.premium + ticketCounts.vip;

    const isSeatBooked = (seatId) => {
        return bookedSeats.includes(seatId);
    };

    const handleSeatClick = (seat) => {
        if (seat.type === 'aisle') return;
        if (isSeatBooked(seat.id)) {
            toast.warning('This seat is already booked');
            return;
        }

        const isSelected = selectedSeats.some(s => s.id === seat.id);

        if (isSelected) {
            setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
        } else {
            const currentTypeCount = selectedSeats.filter(s => s.type === seat.type).length;
            const allowedCount = ticketCounts[seat.type];

            if (currentTypeCount < allowedCount && selectedSeats.length < totalTickets) {
                setSelectedSeats([...selectedSeats, seat]);
            } else if (currentTypeCount >= allowedCount) {
                toast.info(`You can only select ${allowedCount} ${seat.type} seat(s)`);
            }
        }
    };

    const getSeatStatus = (seat) => {
        if (seat.type === 'aisle') return 'aisle';
        if (isSeatBooked(seat.id)) return 'booked';
        if (selectedSeats.some(s => s.id === seat.id)) return 'selected';
        return 'available';
    };

    const calculateTotal = () => {
        return selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
    };

    const proceedToSelect = () => {
        if (totalTickets > 0) {
            setStep('select');
            setSelectedSeats([]);
            // Refresh booked seats when entering selection
            loadBookedSeats();
        }
    };

    const handleRefreshSeats = async () => {
        await loadBookedSeats();
        // Clear any selected seats that are now booked
        setSelectedSeats(prev => prev.filter(s => !bookedSeats.includes(s.id)));
        toast.success('Seat availability updated');
    };

    if (isLoading || !movie || !theater) {
        return (
            <div className="loading-screen">
                <div className="loading-spinner"></div>
                <p>Loading seat map...</p>
            </div>
        );
    }

    return (
        <div className="seat-selection-page">
            {/* Header */}
            <header className="seat-header glass">
                <div className="container seat-header-content">
                    <Link to={`/movie/${id}`} className="back-btn">
                        <ChevronLeft size={20} />
                        Back
                    </Link>

                    <div className="show-info">
                        <h1 className="show-title">{movie.title}</h1>
                        <p className="show-details">
                            {theater.name} | {formatDate(date)} | {showtime}
                        </p>
                    </div>

                    <div className="step-indicator">
                        <span className={`step ${step === 'count' ? 'active' : ''}`}>1. Tickets</span>
                        <span className={`step ${step === 'select' ? 'active' : ''}`}>2. Seats</span>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="seat-main container">
                {step === 'count' ? (
                    // Ticket Count Selection
                    <div className="ticket-selection animate-fadeIn">
                        <h2 className="section-title">How Many Seats?</h2>
                        <p className="section-subtitle">Select the number of tickets for each category</p>

                        <div className="ticket-types">
                            {/* VIP */}
                            <div className="ticket-type glass">
                                <div className="ticket-type-info">
                                    <div className="ticket-color vip"></div>
                                    <div>
                                        <h3>VIP</h3>
                                        <p>Recliner seats with extra legroom</p>
                                    </div>
                                </div>
                                <div className="ticket-price">₹{movie.price?.vip || movie.price_vip}</div>
                                <div className="ticket-counter">
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('vip', -1)}
                                        disabled={ticketCounts.vip === 0}
                                    >
                                        <Minus size={18} />
                                    </button>
                                    <span className="counter-value">{ticketCounts.vip}</span>
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('vip', 1)}
                                        disabled={ticketCounts.vip === 10}
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Premium */}
                            <div className="ticket-type glass">
                                <div className="ticket-type-info">
                                    <div className="ticket-color premium"></div>
                                    <div>
                                        <h3>Premium</h3>
                                        <p>Comfortable premium seating</p>
                                    </div>
                                </div>
                                <div className="ticket-price">₹{movie.price?.premium || movie.price_premium}</div>
                                <div className="ticket-counter">
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('premium', -1)}
                                        disabled={ticketCounts.premium === 0}
                                    >
                                        <Minus size={18} />
                                    </button>
                                    <span className="counter-value">{ticketCounts.premium}</span>
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('premium', 1)}
                                        disabled={ticketCounts.premium === 10}
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Standard */}
                            <div className="ticket-type glass">
                                <div className="ticket-type-info">
                                    <div className="ticket-color standard"></div>
                                    <div>
                                        <h3>Standard</h3>
                                        <p>Regular seating</p>
                                    </div>
                                </div>
                                <div className="ticket-price">₹{movie.price?.standard || movie.price_standard}</div>
                                <div className="ticket-counter">
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('standard', -1)}
                                        disabled={ticketCounts.standard === 0}
                                    >
                                        <Minus size={18} />
                                    </button>
                                    <span className="counter-value">{ticketCounts.standard}</span>
                                    <button
                                        className="counter-btn"
                                        onClick={() => updateTicketCount('standard', 1)}
                                        disabled={ticketCounts.standard === 10}
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button
                            className="btn btn-primary proceed-btn"
                            onClick={proceedToSelect}
                            disabled={totalTickets === 0}
                        >
                            Select Seats ({totalTickets} {totalTickets === 1 ? 'ticket' : 'tickets'})
                        </button>
                    </div>
                ) : (
                    // Seat Map
                    <div className="seat-map-container animate-fadeIn">
                        {/* Refresh Button */}
                        <button
                            className="refresh-seats-btn glass"
                            onClick={handleRefreshSeats}
                            disabled={isRefreshing}
                        >
                            <RefreshCw size={16} className={isRefreshing ? 'spinning' : ''} />
                            Refresh Availability
                        </button>

                        {/* Screen */}
                        <div className="screen-container">
                            <div className="screen">
                                <span>SCREEN</span>
                            </div>
                            <div className="screen-curve"></div>
                        </div>

                        {/* Seat Map */}
                        <div className="seat-map">
                            {seats.map((row, rowIndex) => (
                                <div key={rowIndex} className="seat-row">
                                    <span className="row-label">{row[0]?.row || ''}</span>
                                    <div className="seats">
                                        {row.map((seat) => (
                                            <button
                                                key={seat.id}
                                                className={`seat ${seat.type} ${getSeatStatus(seat)}`}
                                                onClick={() => handleSeatClick(seat)}
                                                disabled={isSeatBooked(seat.id) || seat.type === 'aisle'}
                                                title={seat.type === 'aisle' ? '' : `${seat.id} - ₹${seat.price}${isSeatBooked(seat.id) ? ' (Booked)' : ''}`}
                                            >
                                                {seat.type !== 'aisle' && (
                                                    <span className="seat-number">{seat.number}</span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="row-label">{row[0]?.row || ''}</span>
                                </div>
                            ))}
                        </div>

                        {/* Legend */}
                        <div className="seat-legend">
                            <div className="legend-item">
                                <div className="legend-seat available"></div>
                                <span>Available</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-seat selected"></div>
                                <span>Selected</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-seat booked"></div>
                                <span>Booked</span>
                            </div>
                            <div className="legend-divider"></div>
                            <div className="legend-item">
                                <div className="legend-seat type vip"></div>
                                <span>VIP (₹{movie.price?.vip || movie.price_vip})</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-seat type premium"></div>
                                <span>Premium (₹{movie.price?.premium || movie.price_premium})</span>
                            </div>
                            <div className="legend-item">
                                <div className="legend-seat type standard"></div>
                                <span>Standard (₹{movie.price?.standard || movie.price_standard})</span>
                            </div>
                        </div>

                        {/* Booked seats count */}
                        {bookedSeats.length > 0 && (
                            <div className="booked-info glass">
                                <Info size={16} />
                                <span>{bookedSeats.length} seats already booked for this show</span>
                            </div>
                        )}

                        {/* Selection Info */}
                        <div className="selection-info glass">
                            <Info size={16} />
                            <span>
                                Select {totalTickets - selectedSeats.length} more seat(s):
                                {ticketCounts.vip - selectedSeats.filter(s => s.type === 'vip').length > 0 &&
                                    ` ${ticketCounts.vip - selectedSeats.filter(s => s.type === 'vip').length} VIP`}
                                {ticketCounts.premium - selectedSeats.filter(s => s.type === 'premium').length > 0 &&
                                    ` ${ticketCounts.premium - selectedSeats.filter(s => s.type === 'premium').length} Premium`}
                                {ticketCounts.standard - selectedSeats.filter(s => s.type === 'standard').length > 0 &&
                                    ` ${ticketCounts.standard - selectedSeats.filter(s => s.type === 'standard').length} Standard`}
                            </span>
                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            {step === 'select' && selectedSeats.length > 0 && (
                <footer className="seat-footer glass animate-fadeInUp">
                    <div className="container seat-footer-content">
                        <div className="selected-seats-info">
                            <div className="seats-list">
                                <strong>Selected Seats:</strong>
                                <span>{selectedSeats.map(s => s.id).join(', ')}</span>
                            </div>
                            <div className="total-amount">
                                <span>Total:</span>
                                <strong>₹{calculateTotal()}</strong>
                            </div>
                        </div>

                        <Link
                            to={`/checkout/${id}?seats=${selectedSeats.map(s => s.id).join(',')}&total=${calculateTotal()}&theater=${theaterId}&showtime=${encodeURIComponent(showtime)}&date=${date}&showtimeId=${showtimeId}`}
                            className={`btn btn-primary ${selectedSeats.length !== totalTickets ? 'disabled' : ''}`}
                            onClick={(e) => selectedSeats.length !== totalTickets && e.preventDefault()}
                        >
                            <CreditCard size={18} />
                            Proceed to Pay
                        </Link>
                    </div>
                </footer>
            )}

            {step === 'select' && (
                <button
                    className="change-tickets-btn"
                    onClick={() => setStep('count')}
                >
                    Change Ticket Count
                </button>
            )}
        </div>
    );
};

export default SeatSelection;
