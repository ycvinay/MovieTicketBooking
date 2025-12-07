// Food & Beverages data
export const foodItems = [
    {
        id: 1,
        name: 'Classic Popcorn (Large)',
        category: 'popcorn',
        description: 'Freshly popped butter popcorn',
        price: 250,
        image: '🍿',
        isVeg: true,
        popular: true
    },
    {
        id: 2,
        name: 'Caramel Popcorn',
        category: 'popcorn',
        description: 'Sweet caramel coated popcorn',
        price: 280,
        image: '🍿',
        isVeg: true,
        popular: false
    },
    {
        id: 3,
        name: 'Cheese Popcorn',
        category: 'popcorn',
        description: 'Cheesy flavored popcorn',
        price: 300,
        image: '🍿',
        isVeg: true,
        popular: true
    },
    {
        id: 4,
        name: 'Nachos with Cheese',
        category: 'snacks',
        description: 'Crispy nachos with cheese dip',
        price: 220,
        image: '🧀',
        isVeg: true,
        popular: true
    },
    {
        id: 5,
        name: 'French Fries',
        category: 'snacks',
        description: 'Crispy golden fries',
        price: 150,
        image: '🍟',
        isVeg: true,
        popular: false
    },
    {
        id: 6,
        name: 'Chicken Nuggets',
        category: 'snacks',
        description: '6 pieces with dipping sauce',
        price: 280,
        image: '🍗',
        isVeg: false,
        popular: true
    },
    {
        id: 7,
        name: 'Hot Dog',
        category: 'snacks',
        description: 'Classic hot dog with toppings',
        price: 180,
        image: '🌭',
        isVeg: false,
        popular: false
    },
    {
        id: 8,
        name: 'Coca-Cola (Large)',
        category: 'beverages',
        description: '500ml chilled cola',
        price: 150,
        image: '🥤',
        isVeg: true,
        popular: true
    },
    {
        id: 9,
        name: 'Pepsi (Large)',
        category: 'beverages',
        description: '500ml chilled pepsi',
        price: 150,
        image: '🥤',
        isVeg: true,
        popular: false
    },
    {
        id: 10,
        name: 'Sprite (Large)',
        category: 'beverages',
        description: '500ml chilled sprite',
        price: 150,
        image: '🥤',
        isVeg: true,
        popular: false
    },
    {
        id: 11,
        name: 'Mineral Water',
        category: 'beverages',
        description: '500ml bottled water',
        price: 50,
        image: '💧',
        isVeg: true,
        popular: false
    },
    {
        id: 12,
        name: 'Combo: Popcorn + Cola',
        category: 'combos',
        description: 'Large popcorn + Large cola',
        price: 350,
        image: '🎬',
        isVeg: true,
        popular: true,
        savings: 50
    },
    {
        id: 13,
        name: 'Combo: Nachos + 2 Drinks',
        category: 'combos',
        description: 'Nachos with cheese + 2 drinks',
        price: 450,
        image: '🎬',
        isVeg: true,
        popular: true,
        savings: 70
    },
    {
        id: 14,
        name: 'Family Combo',
        category: 'combos',
        description: '2 Large popcorn + 4 drinks + Nachos',
        price: 850,
        image: '🎬',
        isVeg: true,
        popular: true,
        savings: 150
    }
];

// Promo codes data
export const promoCodes = [
    {
        code: 'FIRST50',
        description: '50% off on first booking',
        discountType: 'percentage',
        discountValue: 50,
        maxDiscount: 200,
        minOrder: 200,
        validUntil: '2025-12-31',
        usageLimit: 1,
        isActive: true
    },
    {
        code: 'CINEVERSE100',
        description: '₹100 off on orders above ₹500',
        discountType: 'flat',
        discountValue: 100,
        maxDiscount: 100,
        minOrder: 500,
        validUntil: '2025-12-31',
        usageLimit: 5,
        isActive: true
    },
    {
        code: 'WEEKEND20',
        description: '20% off on weekend bookings',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 150,
        minOrder: 300,
        validUntil: '2025-12-31',
        usageLimit: 3,
        isActive: true
    },
    {
        code: 'SNACKFREE',
        description: 'Free popcorn on orders above ₹800',
        discountType: 'freeItem',
        discountValue: 0,
        freeItem: 'Classic Popcorn (Large)',
        minOrder: 800,
        validUntil: '2025-12-31',
        usageLimit: 2,
        isActive: true
    }
];

export const validatePromoCode = (code, orderAmount) => {
    const promo = promoCodes.find(p => p.code.toUpperCase() === code.toUpperCase() && p.isActive);

    if (!promo) {
        return { valid: false, error: 'Invalid promo code' };
    }

    if (new Date(promo.validUntil) < new Date()) {
        return { valid: false, error: 'Promo code has expired' };
    }

    if (orderAmount < promo.minOrder) {
        return { valid: false, error: `Minimum order amount is ₹${promo.minOrder}` };
    }

    let discount = 0;
    let freeItem = null;

    if (promo.discountType === 'percentage') {
        discount = Math.min((orderAmount * promo.discountValue) / 100, promo.maxDiscount);
    } else if (promo.discountType === 'flat') {
        discount = promo.discountValue;
    } else if (promo.discountType === 'freeItem') {
        freeItem = promo.freeItem;
    }

    return {
        valid: true,
        promo,
        discount: Math.round(discount),
        freeItem
    };
};
