import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// Validate promo code
router.post('/validate', async (req, res) => {
    try {
        const { code, orderAmount } = req.body;

        if (!code) {
            return res.status(400).json({ valid: false, error: 'Promo code is required' });
        }

        const [promos] = await pool.query(
            'SELECT * FROM promo_codes WHERE code = ? AND is_active = TRUE',
            [code.toUpperCase()]
        );

        if (promos.length === 0) {
            return res.json({ valid: false, error: 'Invalid promo code' });
        }

        const promo = promos[0];

        // Check validity period
        const now = new Date();
        if (promo.valid_from && new Date(promo.valid_from) > now) {
            return res.json({ valid: false, error: 'Promo code is not yet active' });
        }
        if (promo.valid_until && new Date(promo.valid_until) < now) {
            return res.json({ valid: false, error: 'Promo code has expired' });
        }

        // Check usage limit
        if (promo.usage_limit && promo.times_used >= promo.usage_limit) {
            return res.json({ valid: false, error: 'Promo code usage limit reached' });
        }

        // Check minimum order
        if (promo.min_order && orderAmount < promo.min_order) {
            return res.json({ valid: false, error: `Minimum order amount is ₹${promo.min_order}` });
        }

        // Calculate discount
        let discount = 0;
        if (promo.discount_type === 'percentage') {
            discount = (orderAmount * promo.discount_value) / 100;
            if (promo.max_discount && discount > promo.max_discount) {
                discount = promo.max_discount;
            }
        } else {
            discount = promo.discount_value;
        }

        res.json({
            valid: true,
            promo: {
                code: promo.code,
                description: promo.description,
                discountType: promo.discount_type,
                discountValue: promo.discount_value
            },
            discount: Math.round(discount)
        });

    } catch (error) {
        console.error('Validate promo error:', error);
        res.status(500).json({ valid: false, error: 'Failed to validate promo code' });
    }
});

// Get all active promo codes (public)
router.get('/', async (req, res) => {
    try {
        const [promos] = await pool.query(`
      SELECT code, description, discount_type, discount_value, min_order, valid_until
      FROM promo_codes 
      WHERE is_active = TRUE 
        AND (valid_until IS NULL OR valid_until >= CURDATE())
      ORDER BY discount_value DESC
    `);

        res.json({ promos });

    } catch (error) {
        console.error('Get promos error:', error);
        res.status(500).json({ error: 'Failed to get promo codes' });
    }
});

export default router;
