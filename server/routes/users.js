import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const [users] = await pool.query(
            'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Get favorites
        const [favorites] = await pool.query(
            'SELECT movie_id FROM favorites WHERE user_id = ?',
            [req.user.id]
        );

        // Get booking count
        const [bookingCount] = await pool.query(
            'SELECT COUNT(*) as count FROM bookings WHERE user_id = ?',
            [req.user.id]
        );

        res.json({
            user: {
                ...users[0],
                favorites: favorites.map(f => f.movie_id),
                bookingsCount: bookingCount[0].count
            }
        });

    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { name, phone } = req.body;

        await pool.query(
            'UPDATE users SET name = ?, phone = ? WHERE id = ?',
            [name, phone, req.user.id]
        );

        res.json({ message: 'Profile updated' });

    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: 'Failed to update profile' });
    }
});

// Change password
router.put('/change-password', authenticateToken, async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        // Get current user
        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id]);

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Verify current password
        const validPassword = await bcrypt.compare(currentPassword, users[0].password);
        if (!validPassword) {
            return res.status(400).json({ error: 'Current password is incorrect' });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);

        res.json({ message: 'Password changed successfully' });

    } catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
});

// Get favorites
router.get('/favorites', authenticateToken, async (req, res) => {
    try {
        const [favorites] = await pool.query(`
      SELECT m.* FROM movies m
      JOIN favorites f ON m.id = f.movie_id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `, [req.user.id]);

        const formattedMovies = favorites.map(movie => ({
            ...movie,
            genre: movie.genre ? movie.genre.split(',') : [],
            cast: movie.cast_members ? movie.cast_members.split(',').map(c => c.trim()) : [],
            price: {
                standard: movie.price_standard,
                premium: movie.price_premium,
                vip: movie.price_vip
            }
        }));

        res.json({ favorites: formattedMovies });

    } catch (error) {
        console.error('Get favorites error:', error);
        res.status(500).json({ error: 'Failed to get favorites' });
    }
});

// Toggle favorite
router.post('/favorites/:movieId', authenticateToken, async (req, res) => {
    try {
        const movieId = req.params.movieId;

        // Check if already favorited
        const [existing] = await pool.query(
            'SELECT id FROM favorites WHERE user_id = ? AND movie_id = ?',
            [req.user.id, movieId]
        );

        if (existing.length > 0) {
            // Remove from favorites
            await pool.query(
                'DELETE FROM favorites WHERE user_id = ? AND movie_id = ?',
                [req.user.id, movieId]
            );
            res.json({ isFavorite: false, message: 'Removed from favorites' });
        } else {
            // Add to favorites
            await pool.query(
                'INSERT INTO favorites (user_id, movie_id) VALUES (?, ?)',
                [req.user.id, movieId]
            );
            res.json({ isFavorite: true, message: 'Added to favorites' });
        }

    } catch (error) {
        console.error('Toggle favorite error:', error);
        res.status(500).json({ error: 'Failed to update favorites' });
    }
});

// Check if movie is favorited
router.get('/favorites/:movieId/check', authenticateToken, async (req, res) => {
    try {
        const [existing] = await pool.query(
            'SELECT id FROM favorites WHERE user_id = ? AND movie_id = ?',
            [req.user.id, req.params.movieId]
        );

        res.json({ isFavorite: existing.length > 0 });

    } catch (error) {
        console.error('Check favorite error:', error);
        res.status(500).json({ error: 'Failed to check favorite' });
    }
});

export default router;
