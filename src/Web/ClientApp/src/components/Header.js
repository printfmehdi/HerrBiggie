import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

/**
 * Header component for the application
 * 
 * @param {Object} props
 * @param {Number} props.cartItemCount - Number of items in cart
 */
const Header = ({ cartItemCount = 0 }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [isDarkMode, setIsDarkMode] = React.useState(() =>
    localStorage.getItem('theme') === 'dark'
  );

  React.useEffect(() => {
    document.documentElement.setAttribute(
      'data-theme',
      isDarkMode ? 'dark' : 'light'
    );
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);
  
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  
  return (
    <header className="header">
      <div className="header__container">
        <div className="header__logo-container">
          <Link to="/" className="header__logo-link">
            <h1 className="header__logo">HerrBeggie</h1>
          </Link>
        </div>
        
        <div className="header__actions">
          <Link to="/order" className="header__cart-link">
            <div className="header__cart-icon">
              🛒
              {cartItemCount > 0 && (
                <span className="header__cart-badge">{cartItemCount}</span>
              )}
            </div>
          </Link>
          
          <button
            className={`header__menu-toggle ${isMenuOpen ? 'header__menu-toggle--open' : ''}`}
            onClick={toggleMenu}
            aria-expanded={isMenuOpen}
            aria-label={isMenuOpen ? 'Menü schließen' : 'Menü öffnen'}
          >
            <span className="header__menu-toggle-line"></span>
            <span className="header__menu-toggle-line"></span>
            <span className="header__menu-toggle-line"></span>
          </button>

          <button
            className="header__theme-toggle"
            onClick={() => setIsDarkMode((v) => !v)}
            aria-label="Theme wechseln"
          >
            {isDarkMode ? '🌞' : '🌙'}
          </button>
        </div>
      </div>
      
      <nav className={`header__nav ${isMenuOpen ? 'header__nav--open' : ''}`}>
        <ul className="header__nav-list">
          <li className="header__nav-item">
            <Link to="/" className="header__nav-link" onClick={() => setIsMenuOpen(false)}>
              Menü
            </Link>
          </li>
          <li className="header__nav-item">
            <Link to="/order" className="header__nav-link" onClick={() => setIsMenuOpen(false)}>
              Warenkorb
            </Link>
          </li>
          <li className="header__nav-item">
            <Link to="/my-orders" className="header__nav-link" onClick={() => setIsMenuOpen(false)}>
              Meine Bestellungen
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
};

export default Header;
