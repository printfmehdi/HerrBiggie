import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import './SuccessPage.css';
import Header from '../components/Header';
import Confetti from '../components/Confetti';
import { useSound } from '../hooks/useSound';
import successSound from '../../sounds/order-success.mp3';

const SuccessPage = () => {
  const playSuccess = useSound(successSound);

  useEffect(() => {
    playSuccess();
  }, [playSuccess]);

  return (
    <div className="success-page">
      <Header cartItemCount={0} />
      
      <main className="success-page__main">
        <div className="success-page__content">
        <div className="success-page__icon">
          <div className="success-page__checkmark">✓</div>
          <Confetti />
        </div>
          
          <h1 className="success-page__title">Vielen Dank für Ihre Bestellung!</h1>
          
          <p className="success-page__message">
            Ihre Bestellung wurde erfolgreich aufgenommen und wird in Kürze zubereitet.
          </p>
          
          <div className="success-page__actions">
            <Link to="/" className="success-page__button success-page__button--primary">
              Zurück zur Startseite
            </Link>
            
            <Link to="/my-orders" className="success-page__button success-page__button--secondary">
              Meine Bestellungen
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SuccessPage;
