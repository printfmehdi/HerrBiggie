import React from 'react';
import './TotalPriceSummary.css';

const TotalPriceSummary = ({
  items,
  onCheckout,
  isLoading = false,
  voucherCode = '',
  onVoucherChange = () => {},
}) => {
  // Berechne Zwischensumme
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Hinweis: Lieferlogik aktuell deaktiviert
  // const deliveryFee = subtotal >= 15 ? 0 : 2.50;
  // const total = subtotal + deliveryFee;

  const total = subtotal;

  return (
    <div className="price-summary">
      <div className="price-summary__header">
        <h3 className="price-summary__title">Bestellübersicht</h3>
      </div>

      <div className="price-summary__content">
        <div className="price-summary__voucher">
          <input
            type="text"
            className="price-summary__voucher-input"
            placeholder="Gutscheincode"
            value={voucherCode}
            onChange={(e) => onVoucherChange(e.target.value)}
          />
        </div>
        {/* <div className="price-summary__row">
          <span className="price-summary__label">Zwischensumme</span>
          <span className="price-summary__value">{subtotal.toFixed(2)} €</span>
        </div> */}

        {/* Liefergebühr auskommentiert */}
        {/*
        <div className="price-summary__row">
          <span className="price-summary__label">Liefergebühr</span>
          <span className="price-summary__value">
            {deliveryFee === 0 ? (
              <span className="price-summary__free">Kostenlos</span>
            ) : (
              `${deliveryFee.toFixed(2)} €`
            )}
          </span>
        </div>

        {deliveryFee > 0 && subtotal > 0 && (
          <div className="price-summary__free-delivery-notice">
            <span>Noch {(15 - subtotal).toFixed(2)} € bis zur kostenlosen Lieferung</span>
            <div className="price-summary__progress-bar">
              <div 
                className="price-summary__progress" 
                style={{ width: `${Math.min(100, (subtotal / 15) * 100)}%` }}
              ></div>
            </div>
          </div>
        )}
        */}

        <div className="price-summary__row price-summary__row--total">
          <span className="price-summary__label">Gesamtsumme</span>
          <span className="price-summary__value price-summary__value--total">
            {total.toFixed(2)} €
          </span>
        </div>
      </div>

      <button 
        className={`price-summary__checkout-btn ${items.length === 0 ? 'price-summary__checkout-btn--disabled' : ''}`}
        onClick={onCheckout}
        disabled={items.length === 0 || isLoading}
      >
        {isLoading ? (
          <span className="price-summary__loading-spinner"></span>
        ) : (
          'Zur Kasse'
        )}
      </button>
    </div>
  );
};

export default TotalPriceSummary;
