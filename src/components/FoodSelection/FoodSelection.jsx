import { useState } from 'react';
import { X, Plus, Minus, ShoppingBag, Leaf } from 'lucide-react';
import { foodItems } from '../../data/food';
import './FoodSelection.css';

const FoodSelection = ({ isOpen, onClose, onConfirm, selectedItems = [] }) => {
    const [items, setItems] = useState(selectedItems);
    const [activeCategory, setActiveCategory] = useState('all');

    const categories = [
        { id: 'all', label: 'All Items' },
        { id: 'combos', label: 'Combos' },
        { id: 'popcorn', label: 'Popcorn' },
        { id: 'snacks', label: 'Snacks' },
        { id: 'beverages', label: 'Drinks' }
    ];

    const filteredItems = activeCategory === 'all'
        ? foodItems
        : foodItems.filter(item => item.category === activeCategory);

    const getItemQuantity = (itemId) => {
        const item = items.find(i => i.id === itemId);
        return item ? item.quantity : 0;
    };

    const updateQuantity = (item, delta) => {
        const existingIndex = items.findIndex(i => i.id === item.id);

        if (existingIndex >= 0) {
            const newQuantity = items[existingIndex].quantity + delta;
            if (newQuantity <= 0) {
                setItems(items.filter(i => i.id !== item.id));
            } else {
                const newItems = [...items];
                newItems[existingIndex] = { ...newItems[existingIndex], quantity: Math.min(newQuantity, 10) };
                setItems(newItems);
            }
        } else if (delta > 0) {
            setItems([...items, { ...item, quantity: 1 }]);
        }
    };

    const getTotalAmount = () => {
        return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    };

    const getTotalItems = () => {
        return items.reduce((sum, item) => sum + item.quantity, 0);
    };

    const handleConfirm = () => {
        onConfirm(items);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="food-modal-overlay" onClick={onClose}>
            <div className="food-modal glass" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="food-modal-header">
                    <div>
                        <h2>Food & Beverages</h2>
                        <p>Grab a snack to enjoy with your movie!</p>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                {/* Categories */}
                <div className="food-categories">
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => setActiveCategory(cat.id)}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Food Grid */}
                <div className="food-grid">
                    {filteredItems.map(item => {
                        const quantity = getItemQuantity(item.id);
                        return (
                            <div key={item.id} className={`food-card ${quantity > 0 ? 'selected' : ''}`}>
                                {item.popular && <span className="popular-tag">Popular</span>}
                                {item.savings && <span className="savings-tag">Save ₹{item.savings}</span>}

                                <div className="food-emoji">{item.image}</div>

                                <div className="food-info">
                                    <div className="food-name-row">
                                        <h3>{item.name}</h3>
                                        {item.isVeg && (
                                            <span className="veg-badge">
                                                <Leaf size={12} />
                                            </span>
                                        )}
                                    </div>
                                    <p className="food-description">{item.description}</p>
                                    <span className="food-price">₹{item.price}</span>
                                </div>

                                <div className="food-actions">
                                    {quantity > 0 ? (
                                        <div className="quantity-controls">
                                            <button onClick={() => updateQuantity(item, -1)}>
                                                <Minus size={16} />
                                            </button>
                                            <span>{quantity}</span>
                                            <button onClick={() => updateQuantity(item, 1)}>
                                                <Plus size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            className="add-btn"
                                            onClick={() => updateQuantity(item, 1)}
                                        >
                                            <Plus size={16} />
                                            Add
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Footer */}
                <div className="food-modal-footer">
                    <button className="skip-btn" onClick={onClose}>
                        Skip for now
                    </button>

                    {items.length > 0 && (
                        <button className="btn btn-primary confirm-btn" onClick={handleConfirm}>
                            <ShoppingBag size={18} />
                            Add {getTotalItems()} items • ₹{getTotalAmount()}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FoodSelection;
