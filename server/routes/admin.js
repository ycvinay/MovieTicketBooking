import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(isAdmin);

// Dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const [userCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE role = "user"');
        const [movieCount] = await pool.query('SELECT COUNT(*) as count FROM movies');
        const [bookingCount] = await pool.query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = "confirmed"');
        const [revenue] = await pool.query('SELECT SUM(total_amount) as total FROM bookings WHERE payment_status = "completed"');

        // Recent bookings
        const [recentBookings] = await pool.query(`
      SELECT b.*, u.name as user_name, u.email as user_email, m.title as movie_title
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN movies m ON b.movie_id = m.id
      ORDER BY b.created_at DESC
      LIMIT 10
    `);

        // Today's bookings
        const [todayBookings] = await pool.query(`
      SELECT COUNT(*) as count FROM bookings 
      WHERE DATE(created_at) = CURDATE()
    `);

        // Popular movies (by bookings)
        const [popularMovies] = await pool.query(`
      SELECT m.id, m.title, m.poster_url, COUNT(b.id) as booking_count, SUM(b.total_amount) as revenue
      FROM movies m
      LEFT JOIN bookings b ON m.id = b.movie_id AND b.booking_status != 'cancelled'
      GROUP BY m.id
      ORDER BY booking_count DESC
      LIMIT 5
    `);

        res.json({
            stats: {
                totalUsers: userCount[0].count,
                totalMovies: movieCount[0].count,
                totalBookings: bookingCount[0].count,
                totalRevenue: revenue[0].total || 0,
                todayBookings: todayBookings[0].count
            },
            recentBookings: recentBookings.map(b => ({
                ...b,
                seats: b.seats ? b.seats.split(',') : []
            })),
            popularMovies
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});

// Get all bookings with filters
router.get('/bookings', async (req, res) => {
    try {
        const { status, date, movieId, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let query = `
      SELECT b.*, u.name as user_name, u.email as user_email, u.phone as user_phone,
             m.title as movie_title, m.poster_url, t.name as theater_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN movies m ON b.movie_id = m.id
      JOIN theaters t ON b.theater_id = t.id
      WHERE 1=1
    `;
        const params = [];

        if (status) {
            query += ' AND b.booking_status = ?';
            params.push(status);
        }

        if (date) {
            query += ' AND DATE(b.show_date) = ?';
            params.push(date);
        }

        if (movieId) {
            query += ' AND b.movie_id = ?';
            params.push(movieId);
        }

        query += ' ORDER BY b.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [bookings] = await pool.query(query, params);

        // Get total count
        const [countResult] = await pool.query(
            'SELECT COUNT(*) as total FROM bookings',
        );

        res.json({
            bookings: bookings.map(b => ({
                ...b,
                seats: b.seats ? b.seats.split(',') : []
            })),
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: countResult[0].total,
                pages: Math.ceil(countResult[0].total / limit)
            }
        });

    } catch (error) {
        console.error('Admin bookings error:', error);
        res.status(500).json({ error: 'Failed to get bookings' });
    }
});

// Get all users
router.get('/users', async (req, res) => {
    try {
        const { page = 1, limit = 50, search } = req.query;
        const offset = (page - 1) * limit;

        let query = `
          SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
                 COUNT(b.id) as booking_count
          FROM users u
          LEFT JOIN bookings b ON u.id = b.user_id
          WHERE 1=1
        `;
        const params = [];

        if (search) {
            query += ' AND (u.name LIKE ? OR u.email LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        query += ' GROUP BY u.id ORDER BY u.created_at DESC LIMIT ? OFFSET ?';
        params.push(parseInt(limit), parseInt(offset));

        const [users] = await pool.query(query, params);

        res.json({ users });

    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({ error: 'Failed to get users' });
    }
});

// Manage showtimes - accepts single date or array of dates
router.post('/showtimes', async (req, res) => {
    try {
        const { movieId, theaterId, showDate, dates, times } = req.body;

        // Support both single date and array of dates
        const datesToAdd = dates || [showDate];

        let added = 0;
        for (const date of datesToAdd) {
            for (const time of times) {
                try {
                    await pool.query(
                        'INSERT INTO showtimes (movie_id, theater_id, show_date, show_time, available_seats) VALUES (?, ?, ?, ?, 150)',
                        [movieId, theaterId, date, time]
                    );
                    added++;
                } catch (e) {
                    // Skip duplicates
                    console.log('Showtime already exists:', date, time);
                }
            }
        }

        res.json({ message: `Added ${added} showtimes` });

    } catch (error) {
        console.error('Add showtimes error:', error);
        res.status(500).json({ error: 'Failed to add showtimes' });
    }
});

// Delete showtime
router.delete('/showtimes/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM showtimes WHERE id = ?', [req.params.id]);
        res.json({ message: 'Showtime deleted' });
    } catch (error) {
        console.error('Delete showtime error:', error);
        res.status(500).json({ error: 'Failed to delete showtime' });
    }
});

// Update booking status
router.put('/bookings/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        await pool.query(
            'UPDATE bookings SET booking_status = ? WHERE id = ?',
            [status, req.params.id]
        );
        res.json({ message: 'Booking status updated' });
    } catch (error) {
        console.error('Update booking error:', error);
        res.status(500).json({ error: 'Failed to update booking' });
    }
});

// Update user role
router.put('/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;

        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Prevent demoting the last admin
        if (role === 'user') {
            const [adminCount] = await pool.query(
                'SELECT COUNT(*) as count FROM users WHERE role = "admin"'
            );
            if (adminCount[0].count <= 1) {
                return res.status(400).json({ error: 'Cannot remove the last admin' });
            }
        }

        await pool.query(
            'UPDATE users SET role = ? WHERE id = ?',
            [role, req.params.id]
        );
        res.json({ message: 'User role updated' });
    } catch (error) {
        console.error('Update user role error:', error);
        res.status(500).json({ error: 'Failed to update user role' });
    }
});

export default router;
