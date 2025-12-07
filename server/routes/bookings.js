import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Create booking
router.post('/', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const {
            movieId,
            theaterId,
            showtimeId,
            showDate,
            showTime,
            seats,
            ticketCount,
            subtotal,
            convenienceFee,
            gst,
            discount,
            promoCode,
            totalAmount,
            paymentMethod,
            foodItems
        } = req.body;

        // Generate booking code
        const bookingCode = `CV${Date.now().toString().slice(-8)}`;

        // Check if seats are available
        const [existingSeats] = await connection.query(
            'SELECT seat_code FROM booked_seats WHERE showtime_id = ? AND seat_code IN (?)',
            [showtimeId, seats]
        );

        if (existingSeats.length > 0) {
            await connection.rollback();
            return res.status(400).json({
                error: 'Some seats are already booked',
                bookedSeats: existingSeats.map(s => s.seat_code)
            });
        }

        // Create booking
        const [bookingResult] = await connection.query(`
      INSERT INTO bookings (
        booking_code, user_id, movie_id, theater_id, showtime_id,
        show_date, show_time, seats, ticket_count,
        subtotal, convenience_fee, gst, discount, promo_code,
        total_amount, payment_method, payment_status, booking_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', 'confirmed')
    `, [
            bookingCode, req.user.id, movieId, theaterId, showtimeId,
            showDate, showTime, seats.join(','), ticketCount,
            subtotal, convenienceFee, gst, discount || 0, promoCode || null,
            totalAmount, paymentMethod
        ]);

        const bookingId = bookingResult.insertId;

        // Book seats
        for (const seat of seats) {
            await connection.query(
                'INSERT INTO booked_seats (showtime_id, seat_code, booking_id) VALUES (?, ?, ?)',
                [showtimeId, seat, bookingId]
            );
        }

        // Update available seats count
        await connection.query(
            'UPDATE showtimes SET available_seats = available_seats - ? WHERE id = ?',
            [ticketCount, showtimeId]
        );

        // Add food items if any
        if (foodItems && foodItems.length > 0) {
            for (const item of foodItems) {
                await connection.query(
                    'INSERT INTO food_orders (booking_id, item_name, quantity, price) VALUES (?, ?, ?, ?)',
                    [bookingId, item.name, item.quantity, item.price * item.quantity]
                );
            }
        }

        // Update promo code usage
        if (promoCode) {
            await connection.query(
                'UPDATE promo_codes SET times_used = times_used + 1 WHERE code = ?',
                [promoCode]
            );
        }

        await connection.commit();

        // Fetch complete booking details
        const [bookings] = await connection.query(`
      SELECT b.*, m.title as movie_title, m.poster_url, t.name as theater_name, t.location as theater_location
      FROM bookings b
      JOIN movies m ON b.movie_id = m.id
      JOIN theaters t ON b.theater_id = t.id
      WHERE b.id = ?
    `, [bookingId]);

        res.status(201).json({
            message: 'Booking confirmed',
            booking: {
                ...bookings[0],
                seats: seats
            }
        });

    } catch (error) {
        await connection.rollback();
        console.error('Create booking error:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    } finally {
        connection.release();
    }
});

// Get user's bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
    try {
        const [bookings] = await pool.query(`
      SELECT b.*, m.title as movie_title, m.poster_url, m.genre, 
             t.name as theater_name, t.location as theater_location
      FROM bookings b
      JOIN movies m ON b.movie_id = m.id
      JOIN theaters t ON b.theater_id = t.id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [req.user.id]);

        const formattedBookings = bookings.map(b => ({
            ...b,
            seats: b.seats ? b.seats.split(',') : []
        }));

        res.json({ bookings: formattedBookings });

    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ error: 'Failed to get bookings' });
    }
});

// Get single booking
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const [bookings] = await pool.query(`
      SELECT b.*, m.title as movie_title, m.poster_url, m.genre, m.duration, m.certificate,
             t.name as theater_name, t.location as theater_location
      FROM bookings b
      JOIN movies m ON b.movie_id = m.id
      JOIN theaters t ON b.theater_id = t.id
      WHERE b.id = ? AND b.user_id = ?
    `, [req.params.id, req.user.id]);

        if (bookings.length === 0) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        const booking = bookings[0];
        booking.seats = booking.seats ? booking.seats.split(',') : [];

        // Get food orders
        const [foodOrders] = await pool.query(
            'SELECT * FROM food_orders WHERE booking_id = ?',
            [req.params.id]
        );
        booking.foodOrders = foodOrders;

        res.json({ booking });

    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({ error: 'Failed to get booking' });
    }
});

// Cancel booking
router.put('/:id/cancel', authenticateToken, async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // Get booking
        const [bookings] = await connection.query(
            'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
            [req.params.id, req.user.id]
        );

        if (bookings.length === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Booking not found' });
        }

        const booking = bookings[0];

        if (booking.booking_status !== 'confirmed') {
            await connection.rollback();
            return res.status(400).json({ error: 'Booking cannot be cancelled' });
        }

        // Update booking status
        await connection.query(
            'UPDATE bookings SET booking_status = ?, payment_status = ? WHERE id = ?',
            ['cancelled', 'refunded', req.params.id]
        );

        // Release seats
        await connection.query(
            'DELETE FROM booked_seats WHERE booking_id = ?',
            [req.params.id]
        );

        // Update available seats
        await connection.query(
            'UPDATE showtimes SET available_seats = available_seats + ? WHERE id = ?',
            [booking.ticket_count, booking.showtime_id]
        );

        await connection.commit();

        res.json({ message: 'Booking cancelled successfully' });

    } catch (error) {
        await connection.rollback();
        console.error('Cancel booking error:', error);
        res.status(500).json({ error: 'Failed to cancel booking' });
    } finally {
        connection.release();
    }
});

export default router;
