import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './SuccessPage.css';
import '../styles/paymentBadges.css';
import Header from '../components/Header';
import confetti from 'canvas-confetti';
import { OrdersClient } from '../web-api-client.ts';
import { initializeSignalR, onOrderPaid, onOrderPaymentUpdated } from '../services/signalRService';
import {
  getPaymentStatusLabel,
  getPaymentBadgeClass,
  getPaymentStatusHint,
  normalizePaymentStatus,
  normalizePaymentMethod,
  isPaymentCompleted,
} from '../utils/paymentStatusUtils';

const normalizePayment = (payment) => {
  if (payment === undefined) {
    return undefined;
  }

  if (payment === null) {
    return null;
  }

  return {
    ...payment,
    paidAt:
      payment.paidAt === null || payment.paidAt === undefined
        ? payment.paidAt
        : new Date(payment.paidAt),
  };
};

const SuccessPage = () => {
  const location = useLocation();
  const orderIdFromState = location.state?.orderId;
  const orderIdFromQuery = new URLSearchParams(location.search).get('orderId');
  const parsedOrderIdFromQuery = orderIdFromQuery ? Number(orderIdFromQuery) : undefined;
  const orderId = orderIdFromState ?? parsedOrderIdFromQuery;
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(orderId));
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  }, []);

  useEffect(() => {
    if (!orderId || Number.isNaN(orderId)) {
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);

    const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);

    client.getOrderDetails(orderId)
      .then(data => {
        if (!active) {
          return;
        }

        setOrder({
          ...data,
          payment: normalizePayment(data.payment),
        });
        setErrorMessage('');
      })
      .catch(error => {
        console.error('Failed to load order details', error);
        if (active) {
          setErrorMessage('Die Bestellung konnte nicht geladen werden.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  useEffect(() => {
    if (!orderId || Number.isNaN(orderId)) {
      return;
    }

    initializeSignalR();
    const handleUpdate = (update) => {
      if (!update || update.id !== orderId) {
        return;
      }

      setOrder(prev => {
        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          payment: update.payment !== undefined ? normalizePayment(update.payment) : prev.payment,
          status: update.status ?? prev.status,
        };
      });
    };

    const unsubscribePayment = onOrderPaymentUpdated(handleUpdate);
    const unsubscribePaid = onOrderPaid(handleUpdate);

    return () => {
      unsubscribePayment();
      unsubscribePaid();
    };
  }, [orderId]);

  const paymentStatus = normalizePaymentStatus(order?.payment?.status);
  const paymentMethod = normalizePaymentMethod(order?.payment?.method);
  const paymentLabel = getPaymentStatusLabel(paymentStatus, paymentMethod);
  const paymentBadgeClass = getPaymentBadgeClass(paymentStatus);
  const paymentHint = order?.payment?.failureMessage || getPaymentStatusHint(paymentStatus, paymentMethod);
  const paymentCompleted = isPaymentCompleted(order?.payment?.status);

  const messageText = useMemo(() => {
    if (!order) {
      return 'Ihre Bestellung wurde erfolgreich aufgenommen und wird in Kürze zubereitet.';
    }

    if (paymentCompleted) {
      return 'Ihre Bestellung ist bezahlt und wird in Kürze zubereitet.';
    }

    if (paymentMethod === 'Cash') {
      return 'Ihre Bestellung wurde aufgenommen. Bitte zahlen Sie bei der Abholung vor Ort.';
    }

    return 'Ihre Bestellung wurde aufgenommen. Sie können die Zahlung jederzeit abschließen.';
  }, [order, paymentCompleted, paymentMethod]);

  return (
    <div className="success-page">
      <Header cartItemCount={0} />

      <main className="success-page__main">
        <div className="success-page__content">
          <div className="success-page__icon">
            <div className="success-page__checkmark">✓</div>
          </div>

          <h1 className="success-page__title">Vielen Dank für Ihre Bestellung!</h1>

          <p className="success-page__message">
            {messageText}
          </p>

          {isLoading && (
            <div className="success-page__loader">
              <div className="success-page__spinner" aria-hidden="true"></div>
              <span>Wir laden die aktuellen Zahlungsinformationen...</span>
            </div>
          )}

          {errorMessage && !isLoading && (
            <div className="success-page__alert success-page__alert--error">{errorMessage}</div>
          )}

          {order && !isLoading && (
            <div className="success-page__order">
              <div className="success-page__order-row">
                <span>Bestellnummer</span>
                <strong>#{order.id}</strong>
              </div>
              <div className="success-page__order-row success-page__order-row--badge">
                <span>Zahlungsstatus</span>
                <span className={`payment-badge ${paymentBadgeClass}`}>{paymentLabel}</span>
              </div>
              {paymentHint && (
                <div className={`success-page__order-hint ${order.payment?.failureMessage ? 'success-page__order-hint--error' : ''}`}>
                  {paymentHint}
                </div>
              )}
            </div>
          )}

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
