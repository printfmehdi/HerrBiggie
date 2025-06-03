import React from 'react';
import './ShoppingCartItem.css';

/**
 * ShoppingCartItem component for displaying items in the cart
 * 
 * @param {Object} props
 * @param {Object} props.item - Cart item data
 * @param {Function} props.onIncrease - Function to handle increasing quantity
 * @param {Function} props.onDecrease - Function to handle decreasing quantity
 * @param {Function} props.onRemove - Function to handle removing item
 */
const ShoppingCartItem = ({ item, onIncrease, onDecrease, onRemove }) => {
  if (!item) return null;

  // Format modifications for display
  const formatModifications = (item) => {
    if (!item.ingredientModifications || item.ingredientModifications.length === 0) {
      return null;
    }

    return (
      <div className="cart-item__modifications">
        {item.ingredientModifications.map((mod, index) => (
          <span key={index} className="cart-item__modification">
            {mod.modificationType === 'Added' ? 'Extra' : 'Ohne'} {mod.ingredientName}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="cart-item">
      <div className="cart-item__info">
        <div className="cart-item__image-container">
          {item.imageUrl ? (
            <img 
              src={item.imageUrl} 
              alt={item.name} 
              className="cart-item__image" 
            />
          ) : (
            <div className="cart-item__image-placeholder">🍽️</div>
          )}
        </div>
        
        <div className="cart-item__details">
          <h3 className="cart-item__name">{item.name}</h3>
          {formatModifications(item)}
          <div className="cart-item__price">
            {(item.price * item.quantity).toFixed(2)} €
          </div>
        </div>
      </div>
      
      <div className="cart-item__actions">
        <div className="cart-item__quantity-controls">
          <button 
            className="cart-item__quantity-btn cart-item__quantity-btn--decrease"
            onClick={() => onDecrease(item.cartItemId)}
            aria-label="Menge verringern"
          >
            −
          </button>
          
          <span className="cart-item__quantity">{item.quantity}</span>
          
          <button 
            className="cart-item__quantity-btn cart-item__quantity-btn--increase"
            onClick={() => onIncrease(item.cartItemId)}
            aria-label="Menge erhöhen"
          >
            +
          </button>
        </div>
        
        <button 
          className="cart-item__remove-btn"
          onClick={() => onRemove(item.cartItemId)}
          aria-label="Artikel entfernen"
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default ShoppingCartItem;
