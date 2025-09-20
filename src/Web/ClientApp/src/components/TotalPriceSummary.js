import React from 'react';
import './TotalPriceSummary.css';

const TotalPriceSummary = ({
  items,
  onCheckout,
  isLoading = false,
  voucherCode = '',
  onVoucherChange = () => {},
  onVoucherApply = () => {},
  voucherMessage = '',
  discountPercentage = 0,
  customerNote = '',
  onCustomerNoteChange = () => {},
}) => {
  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = discountPercentage > 0 ? (subtotal * discountPercentage) / 100 : 0;
  const total = subtotal - discount;

  return (
    <div className="price-summary">
      <div className="price-summary__header">
        <h3 className="price-summary__title">Bestellübersicht</h3>
      </div>

      <div className="price-summary__content">

        {/* Gutscheincode */}
        <div className="price-summary__voucher">
          <div className="price-summary__voucher-row">
            <input
              type="text"
              className="price-summary__voucher-input"
              placeholder="Gutscheincode"
              value={voucherCode}
              onChange={(e) => onVoucherChange(e.target.value)}
            />
            <button
              className="price-summary__voucher-apply-btn"
              type="button"
              onClick={onVoucherApply}
              disabled={!voucherCode || isLoading}
              aria-disabled={!voucherCode || isLoading}
              title={!voucherCode ? 'Bitte Code eingeben' : 'Gutschein anwenden'}
            >
              Anwenden
            </button>
          </div>
          {voucherMessage && (
            <div className={`price-summary__voucher-message${voucherMessage.toLowerCase().includes('invalid') ? ' error' : ''}`}>
              {voucherMessage}
            </div>
          )}
        </div>

        {/* 👇 Kunden-Notiz */}
        <div className="price-summary__note">
          <label htmlFor="customerNote" className="price-summary__note-label">
            Hinweis für die Küche
          </label>
          <textarea
            id="customerNote"
            className="price-summary__note-textarea"
            value={customerNote}
            onChange={(e) => onCustomerNoteChange(e.target.value)}
            placeholder="z. B. ohne Zwiebeln, extra scharf ..."
            maxLength={500}
            rows={3}
          />
          <div className="price-summary__note-hint">
            {`${customerNote.length}/500`}
          </div>
        </div>

        {discount > 0 && (
          <div className="price-summary__row">
            <span className="price-summary__label">Rabatt</span>
            <span className="price-summary__value">- {discount.toFixed(2)} €</span>
          </div>
        )}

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
        {isLoading ? <span className="price-summary__loading-spinner"></span> : 'Bestellung aufgeben'}
      </button>
    </div>
  );
};

export default TotalPriceSummary;
