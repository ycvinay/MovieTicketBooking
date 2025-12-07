import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Get all theaters
router.get('/', async (req, res) => {
    try {
        const [theaters] = await pool.query('SELECT * FROM theaters ORDER BY name');

        const formattedTheaters = theaters.map(theater => ({
            ...theater,
            amenities: theater.amenities ? theater.amenities.split(',') : []
        }));

        res.json({ theaters: formattedTheaters });

    } catch (error) {
        console.error('Get theaters error:', error);
        res.status(500).json({ error: 'Failed to get theaters' });
    }
});

// Get single theater
router.get('/:id', async (req, res) => {
    try {
        const [theaters] = await pool.query('SELECT * FROM theaters WHERE id = ?', [req.params.id]);

        if (theaters.length === 0) {
            return res.status(404).json({ error: 'Theater not found' });
        }

        const theater = theaters[0];
        theater.amenities = theater.amenities ? theater.amenities.split(',') : [];

        res.json({ theater });

    } catch (error) {
        console.error('Get theater error:', error);
        res.status(500).json({ error: 'Failed to get theater' });
    }
});

// Get booked seats for a showtime
router.get('/showtime/:showtimeId/seats', async (req, res) => {
    try {
        const [bookedSeats] = await pool.query(
            'SELECT seat_code FROM booked_seats WHERE showtime_id = ?',
            [req.params.showtimeId]
        );

        const [showtime] = await pool.query(`
      SELECT s.*, t.total_rows, t.seats_per_row 
      FROM showtimes s 
      JOIN theaters t ON s.theater_id = t.id 
      WHERE s.id = ?
    `, [req.params.showtimeId]);

        if (showtime.length === 0) {
            return res.status(404).json({ error: 'Showtime not found' });
        }

        res.json({
            bookedSeats: bookedSeats.map(s => s.seat_code),
            totalRows: showtime[0].total_rows || 10,
            seatsPerRow: showtime[0].seats_per_row || 15
        });

    } catch (error) {
        console.error('Get seats error:', error);
        res.status(500).json({ error: 'Failed to get seats' });
    }
});

export default router;
