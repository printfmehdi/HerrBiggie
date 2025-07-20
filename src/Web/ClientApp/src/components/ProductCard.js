import React, { useState } from 'react';
import './ProductCard.css';

const ProductCard = ({ product = {}, onAddToCart, onCustomize }) => {
  const [isVeggie, setIsVeggie] = useState(false);
  const [portionSize, setPortionSize] = useState('Normal');

  if (!product.id && !product.name) return null;

  const portionSizes = [
    { value: 'Small', label: 'Klein' },
    { value: 'Normal', label: 'Normal' },
    { value: 'Large', label: 'Groß' }
  ];

  const calculateTotalPrice = () => {
    let price = product.price;
    if (isVeggie) price -= 1;
    price += portionSize === 'Small' ? -1 : portionSize === 'Large' ? 1 : 0;
    return price;
  };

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
        <div className="product-card__price">{calculateTotalPrice().toFixed(2)} €</div>

        {product.categoryName !== 'getranke' && (
          <div className="product-card__options-inline">
            <label className="product-card__veggie-inline">
              <input
                type="checkbox"
                checked={isVeggie}
                onChange={(e) => setIsVeggie(e.target.checked)}
              />
              <span className="veggie-icon" role="img" aria-label="Veggie">🌱</span>
              <span>Veggie</span>
            </label>

            <div className="product-card__portion-inline">
              {portionSizes.map(opt => (
                <button
                  key={opt.value}
                  type="button"
                  className={`product-card__portion-btn${portionSize === opt.value ? ' active' : ''}`}
                  onClick={() => setPortionSize(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="product-card__actions">
          {product.categoryName !== 'getranke' && (
            <button
              className="product-card__button product-card__button--customize"
              onClick={() => onCustomize(product, isVeggie, portionSize)}
            >
              Zutaten anpassen
            </button>
          )}
          <button
            className="product-card__button product-card__button--add"
            onClick={() => onAddToCart({
              ...product,
              isVeggie,
              portionSize,
              price: calculateTotalPrice()
            })}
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
