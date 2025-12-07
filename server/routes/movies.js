import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, isAdmin } from '../middleware/auth.js';

const router = express.Router();

// Get all movies
router.get('/', async (req, res) => {
    try {
        const { featured, nowShowing, search, genre } = req.query;

        let query = 'SELECT * FROM movies WHERE 1=1';
        const params = [];

        if (featured === 'true') {
            query += ' AND is_featured = TRUE';
        }

        if (nowShowing === 'true') {
            query += ' AND is_now_showing = TRUE';
        }

        if (search) {
            query += ' AND (title LIKE ? OR director LIKE ?)';
            params.push(`%${search}%`, `%${search}%`);
        }

        if (genre) {
            query += ' AND genre LIKE ?';
            params.push(`%${genre}%`);
        }

        query += ' ORDER BY rating DESC';

        const [movies] = await pool.query(query, params);

        // Format movies
        const formattedMovies = movies.map(movie => ({
            ...movie,
            genre: movie.genre ? movie.genre.split(',') : [],
            cast: movie.cast_members ? movie.cast_members.split(',').map(c => c.trim()) : [],
            price: {
                standard: movie.price_standard,
                premium: movie.price_premium,
                vip: movie.price_vip
            }
        }));

        res.json({ movies: formattedMovies });

    } catch (error) {
        console.error('Get movies error:', error);
        res.status(500).json({ error: 'Failed to get movies' });
    }
});

// Get single movie by ID
router.get('/:id', async (req, res) => {
    try {
        const [movies] = await pool.query('SELECT * FROM movies WHERE id = ?', [req.params.id]);

        if (movies.length === 0) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        const movie = movies[0];
        const formattedMovie = {
            ...movie,
            genre: movie.genre ? movie.genre.split(',') : [],
            cast: movie.cast_members ? movie.cast_members.split(',').map(c => c.trim()) : [],
            price: {
                standard: movie.price_standard,
                premium: movie.price_premium,
                vip: movie.price_vip
            }
        };

        res.json({ movie: formattedMovie });

    } catch (error) {
        console.error('Get movie error:', error);
        res.status(500).json({ error: 'Failed to get movie' });
    }
});

// Get showtimes for a movie
router.get('/:id/showtimes', async (req, res) => {
    try {
        const { date, theaterId } = req.query;

        let query = `
      SELECT s.*, DATE_FORMAT(s.show_date, '%Y-%m-%d') as formatted_date, 
             t.name as theater_name, t.location as theater_location, t.amenities
      FROM showtimes s
      JOIN theaters t ON s.theater_id = t.id
      WHERE s.movie_id = ?
    `;
        const params = [req.params.id];

        if (date) {
            query += ' AND s.show_date = ?';
            params.push(date);
        } else {
            // Default to today and next 7 days
            query += ' AND s.show_date >= CURDATE() AND s.show_date <= DATE_ADD(CURDATE(), INTERVAL 7 DAY)';
        }

        if (theaterId) {
            query += ' AND s.theater_id = ?';
            params.push(theaterId);
        }

        query += ' ORDER BY s.show_date, s.show_time';

        const [showtimes] = await pool.query(query, params);

        // Group by date and theater
        const grouped = {};
        showtimes.forEach(show => {
            // Use the formatted_date from SQL which is timezone-safe
            const dateKey = show.formatted_date;

            if (!grouped[dateKey]) {
                grouped[dateKey] = {};
            }
            if (!grouped[dateKey][show.theater_id]) {
                grouped[dateKey][show.theater_id] = {
                    theater: {
                        id: show.theater_id,
                        name: show.theater_name,
                        location: show.theater_location,
                        amenities: show.amenities ? show.amenities.split(',') : []
                    },
                    shows: []
                };
            }
            grouped[dateKey][show.theater_id].shows.push({
                id: show.id,
                time: show.show_time.slice(0, 5),
                availableSeats: show.available_seats
            });
        });

        res.json({ showtimes: grouped });

    } catch (error) {
        console.error('Get showtimes error:', error);
        res.status(500).json({ error: 'Failed to get showtimes' });
    }
});

// Admin: Create movie
router.post('/', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { title, synopsis, director, cast, genre, duration, releaseYear, language, certificate, rating, posterUrl, backdropUrl, prices, isNowShowing, isFeatured } = req.body;

        const [result] = await pool.query(`
      INSERT INTO movies (title, synopsis, director, cast_members, genre, duration, release_year, language, certificate, rating, poster_url, backdrop_url, price_standard, price_premium, price_vip, is_now_showing, is_featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
            title, synopsis, director,
            Array.isArray(cast) ? cast.join(', ') : cast,
            Array.isArray(genre) ? genre.join(',') : genre,
            duration, releaseYear, language, certificate, rating, posterUrl, backdropUrl,
            prices?.standard || 150, prices?.premium || 250, prices?.vip || 400,
            isNowShowing !== false, isFeatured === true
        ]);

        res.status(201).json({ message: 'Movie created', movieId: result.insertId });

    } catch (error) {
        console.error('Create movie error:', error);
        res.status(500).json({ error: 'Failed to create movie' });
    }
});

// Admin: Update movie
router.put('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        const { title, synopsis, director, cast, genre, duration, releaseYear, language, certificate, rating, posterUrl, backdropUrl, prices, isNowShowing, isFeatured } = req.body;

        await pool.query(`
      UPDATE movies SET 
        title = ?, synopsis = ?, director = ?, cast_members = ?, genre = ?,
        duration = ?, release_year = ?, language = ?, certificate = ?, rating = ?,
        poster_url = ?, backdrop_url = ?, price_standard = ?, price_premium = ?, price_vip = ?,
        is_now_showing = ?, is_featured = ?
      WHERE id = ?
    `, [
            title, synopsis, director,
            Array.isArray(cast) ? cast.join(', ') : cast,
            Array.isArray(genre) ? genre.join(',') : genre,
            duration, releaseYear, language, certificate, rating, posterUrl, backdropUrl,
            prices?.standard, prices?.premium, prices?.vip,
            isNowShowing, isFeatured, req.params.id
        ]);

        res.json({ message: 'Movie updated' });

    } catch (error) {
        console.error('Update movie error:', error);
        res.status(500).json({ error: 'Failed to update movie' });
    }
});

// Admin: Delete movie
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
    try {
        await pool.query('DELETE FROM movies WHERE id = ?', [req.params.id]);
        res.json({ message: 'Movie deleted' });
    } catch (error) {
        console.error('Delete movie error:', error);
        res.status(500).json({ error: 'Failed to delete movie' });
    }
});

export default router;
