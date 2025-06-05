import React from 'react';
import './ProductCard.css';
import { useSound } from '../hooks/useSound';
import dingSound from '../../sounds/add-to-cart.mp3';

/**
 * ProductCard component for displaying food items in the menu
 * 
 * @param {Object} props
 * @param {Object} props.product - Product data object
 * @param {Function} props.onAddToCart - Function to handle adding product to cart
 * @param {Function} props.onCustomize - Function to handle customizing product ingredients
 */
const ProductCard = ({ product, onAddToCart, onCustomize }) => {
  const playDing = useSound(dingSound);
  if (!product) return null;

  return (
    <div className="product-card">
      <div className="product-card__image-container">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name} 
            className="product-card__image" 
          />
        ) : (
          <div className="product-card__image-placeholder">
            <span>🍽️</span>
          </div>
        )}
        {product.category && (
          <span className="product-card__category">{product.category}</span>
        )}
      </div>
      
      <div className="product-card__content">
        <h3 className="product-card__title">{product.name}</h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__price">{product.price.toFixed(2)} €</div>
        
        <div className="product-card__actions">
        {product.categoryName !== 'getranke' && (
          <button 
            className="product-card__button product-card__button--customize"
            onClick={() => onCustomize(product)}
            aria-label={`Zutaten für ${product.name} anpassen`}
          >
            Zutaten anpassen
          </button>
        )}
          <button
            className="product-card__button product-card__button--add"
            onClick={() => {
              playDing();
              onAddToCart(product);
            }}
            aria-label={`${product.name} zum Warenkorb hinzufügen`}
          >
            <span className="product-card__button-icon">+</span>
            <span className="product-card__button-text">Hinzufügen</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
