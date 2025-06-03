import React from 'react';
import './BottomNavbar.css';
import { Link, useLocation } from 'react-router-dom';

/**
 * BottomNavbar component for mobile navigation
 * 
 * @param {Object} props
 * @param {Number} props.cartItemCount - Number of items in cart
 */
const BottomNavbar = ({ cartItemCount = 0 }) => {
  const location = useLocation();
  
  const isActive = (path) => {
    return location.pathname === path;
  };
  
  return (
    <nav className="bottom-navbar">
      <div className="bottom-navbar__container">
        <Link 
          to="/" 
          className={`bottom-navbar__item ${isActive('/') ? 'bottom-navbar__item--active' : ''}`}
          aria-label="Menü"
        >
          <div className="bottom-navbar__icon">🍽️</div>
          <span className="bottom-navbar__label">Menü</span>
        </Link>
        
        <Link 
          to="/order" 
          className={`bottom-navbar__item ${isActive('/order') ? 'bottom-navbar__item--active' : ''}`}
          aria-label="Warenkorb"
        >
          <div className="bottom-navbar__icon">
            🛒
            {cartItemCount > 0 && (
              <span className="bottom-navbar__badge">{cartItemCount}</span>
            )}
          </div>
          <span className="bottom-navbar__label">Warenkorb</span>
        </Link>
        
        <Link 
          to="/my-orders" 
          className={`bottom-navbar__item ${isActive('/my-orders') ? 'bottom-navbar__item--active' : ''}`}
          aria-label="Bestellungen"
        >
          <div className="bottom-navbar__icon">📋</div>
          <span className="bottom-navbar__label">Bestellungen</span>
        </Link>
      </div>
    </nav>
  );
};

export default BottomNavbar;
