import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Movies from './pages/Movies/Movies';
import MovieDetails from './pages/MovieDetails/MovieDetails';
import SeatSelection from './pages/SeatSelection/SeatSelection';
import Checkout from './pages/Checkout/Checkout';
import ComingSoon from './pages/ComingSoon/ComingSoon';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Profile from './pages/Profile/Profile';
import AdminDashboard from './pages/Admin/AdminDashboard';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <Router>
          <Routes>
            {/* Admin Route - No Navbar/Footer */}
            <Route path="/admin/*" element={<AdminDashboard />} />

            {/* Main App Routes */}
            <Route path="/*" element={
              <div className="app">
                <Navbar />
                <main className="main-content">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/movies" element={<Movies />} />
                    <Route path="/movie/:id" element={<MovieDetails />} />
                    <Route path="/seats/:id" element={<SeatSelection />} />
                    <Route path="/checkout/:id" element={<Checkout />} />
                    <Route path="/coming-soon" element={<ComingSoon />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/offers" element={<Offers />} />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            } />
          </Routes>
        </Router>
      </ToastProvider>
    </AuthProvider>
  );
}

// Placeholder pages
const Offers = () => (
  <div className="placeholder-page">
    <div className="container">
      <h1>Exclusive Offers</h1>
      <p>Amazing deals coming soon! Sign up for notifications.</p>
      <div className="offers-grid">
        <div className="offer-card glass">
          <div className="offer-badge">50% OFF</div>
          <h3>First Booking Discount</h3>
          <p>Use code <strong>FIRST50</strong> on your first booking</p>
          <span className="offer-validity">Valid till Dec 31, 2025</span>
        </div>
        <div className="offer-card glass">
          <div className="offer-badge">₹100 OFF</div>
          <h3>Weekend Special</h3>
          <p>Use code <strong>WEEKEND20</strong> on weekend bookings</p>
          <span className="offer-validity">Valid on Sat & Sun</span>
        </div>
        <div className="offer-card glass">
          <div className="offer-badge">FREE</div>
          <h3>Free Popcorn</h3>
          <p>Use code <strong>SNACKFREE</strong> on orders above ₹800</p>
          <span className="offer-validity">Limited time offer</span>
        </div>
      </div>
    </div>
  </div>
);

const NotFound = () => (
  <div className="placeholder-page">
    <div className="container">
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      <a href="/" className="btn btn-primary">Go Home</a>
    </div>
  </div>
);

export default App;
