import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './CardPaymentPage.css';
import '../styles/paymentBadges.css';
import Header from '../components/Header';
import { OrdersClient } from '../web-api-client.ts';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import {
  getPaymentStatusLabel,
  getPaymentBadgeClass,
  getPaymentStatusHint,
  isPaymentCompleted,
  normalizePaymentStatus,
  normalizePaymentMethod,
} from '../utils/paymentStatusUtils';
import { initializeSignalR, onOrderPaid, onOrderPaymentUpdated } from '../services/signalRService';

const envPublishableKey = process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY;
const apiBaseUrl = process.env.REACT_APP_API_BASE_URL?.replace(/\/$/, '') ?? '';
const CARD_PAYMENT_FALLBACK_CODE = 'card_payment_fallback_to_cash';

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

const CardPaymentForm = ({
  orderId,
  isConfirming,
  setIsConfirming,
  setErrorMessage,
  setInfoMessage,
  refreshPaymentData,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsConfirming(true);

    try {
      const result = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment/${orderId}?redirect=completed`,
        },
        redirect: 'if_required',
      });

      if (result.error) {
        setErrorMessage(result.error.message || 'Die Zahlung konnte nicht abgeschlossen werden.');
        return;
      }

      const intentStatus = result.paymentIntent?.status;
      if (intentStatus === 'succeeded') {
        setInfoMessage('Zahlung bestätigt. Vielen Dank!');
      } else if (intentStatus === 'processing') {
        setInfoMessage('Die Zahlung wird verarbeitet. Bitte warte einen Moment.');
      } else if (intentStatus === 'requires_action') {
        setInfoMessage('Bitte folge den Hinweisen zur Zahlungsbestätigung.');
      }

      try {
        await refreshPaymentData();
      } catch (refreshError) {
        console.error('Failed to refresh payment data after confirmation', refreshError);
      }
    } catch (error) {
      console.error('Failed to confirm payment', error);
      setErrorMessage(error.message || 'Die Zahlung konnte nicht abgeschlossen werden.');
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <form className="card-payment-page__form" onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        type="submit"
        className="card-payment-page__submit"
        disabled={isConfirming || !stripe || !elements}
      >
        {isConfirming ? 'Wird bestätigt...' : 'Zahlung bestätigen'}
      </button>
    </form>
  );
};

const CardPaymentPage = () => {
  const { orderId: orderIdParam } = useParams();
  const orderIdNumber = Number(orderIdParam);
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [paymentIntent, setPaymentIntent] = useState(null);
  const [isLoading, setIsLoading] = useState(!Number.isNaN(orderIdNumber));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRetryingCard, setIsRetryingCard] = useState(false);
  const [publishableKey, setPublishableKey] = useState(envPublishableKey ?? '');
  const [isLoadingPublishableKey, setIsLoadingPublishableKey] = useState(!envPublishableKey);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const lastFetchedOrderIdRef = useRef(null);

  const cardFallbackMessage =
    'Kartenzahlung ist aktuell nicht möglich. Wir haben deine Bestellung auf Barzahlung umgestellt. Du kannst es später erneut versuchen oder bei Abholung bar zahlen.';

  const fetchPaymentData = useCallback(async (options = {}) => {
    const { attemptCardPayment = true } = options;

    if (Number.isNaN(orderIdNumber)) {
      throw new Error('Ungültige Bestellnummer');
    }

    const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);
    const orderDetails = await client.getOrderDetails(orderIdNumber);
    const normalizedOrder = {
      ...orderDetails,
      payment: normalizePayment(orderDetails.payment),
    };
    setOrder(normalizedOrder);

    const paymentMethod = normalizePaymentMethod(normalizedOrder.payment?.method);
    const paymentFailureCode = normalizedOrder.payment?.failureCode;
    const isCardFallback = paymentFailureCode === CARD_PAYMENT_FALLBACK_CODE;

    const shouldAttemptCardPayment =
      paymentMethod === 'Card' || (isCardFallback && attemptCardPayment);

    if (!shouldAttemptCardPayment) {
      setPaymentIntent(null);
      setInfoMessage(isCardFallback ? cardFallbackMessage : 'Diese Bestellung wird nicht online bezahlt.');
      setErrorMessage('');
      return { order: normalizedOrder, intent: null };
    }

    const intent = await client.createPaymentIntent(orderIdNumber);
    setPaymentIntent(intent);
    setInfoMessage(intent?.failureCode === CARD_PAYMENT_FALLBACK_CODE ? cardFallbackMessage : '');
    setErrorMessage('');
    return { order: normalizedOrder, intent };
  }, [cardFallbackMessage, orderIdNumber]);

  useEffect(() => {
    if (publishableKey) {
      setIsLoadingPublishableKey(false);
      return;
    }

    let active = true;

    const loadPublishableKey = async () => {
      setIsLoadingPublishableKey(true);
      try {
        const response = await fetch(`${apiBaseUrl}/api/Payments/providers/stripe/publishable-key`);
        if (!response.ok) {
          throw new Error(`Failed to load publishable key: ${response.status}`);
        }

        const payload = await response.json();
        const key = payload?.publishableKey ?? '';
        if (active) {
          setPublishableKey(key);
        }
      } catch (error) {
        console.error('Failed to load Stripe publishable key', error);
      } finally {
        if (active) {
          setIsLoadingPublishableKey(false);
        }
      }
    };

    loadPublishableKey();

    return () => {
      active = false;
    };
  }, [publishableKey]);

  useEffect(() => {
    if (Number.isNaN(orderIdNumber)) {
      setIsLoading(false);
      setErrorMessage('Die Bestellung konnte nicht gefunden werden.');
      return;
    }

    let active = true;
    
    if (lastFetchedOrderIdRef.current === orderIdNumber) {
      return () => {
        active = false;
      };
    }

    lastFetchedOrderIdRef.current = orderIdNumber;

    const load = async () => {
      setIsLoading(true);
      try {
        await fetchPaymentData();
      } catch (error) {
        if (!active) {
          return;
        }

        console.error('Failed to load payment data', error);
        if (error.message && error.message.includes('Ungültige')) {
          setErrorMessage('Die Bestellung konnte nicht gefunden werden.');
        } else {
          setErrorMessage('Die Zahlungsdaten konnten nicht geladen werden. Bitte versuche es erneut.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [fetchPaymentData, orderIdNumber]);

  const handleSignalUpdate = useCallback((updatedOrder) => {
    if (!updatedOrder || updatedOrder.id !== orderIdNumber) {
      return;
    }

    setOrder((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        payment: updatedOrder.payment !== undefined ? normalizePayment(updatedOrder.payment) : prev.payment,
        status: updatedOrder.status ?? prev.status,
        totalPrice: updatedOrder.totalPrice ?? prev.totalPrice,
      };
    });

    setPaymentIntent((prev) => {
      if (!prev) {
        return prev;
      }

      return {
        ...prev,
        status: updatedOrder.payment?.status ?? prev.status,
        failureCode: updatedOrder.payment?.failureCode ?? prev.failureCode,
        failureMessage: updatedOrder.payment?.failureMessage ?? prev.failureMessage,
      };
    });

    const updatedStatus = normalizePaymentStatus(updatedOrder.payment?.status);
    if (updatedStatus === 'Succeeded') {
      setErrorMessage('');
      setInfoMessage('Zahlung bestätigt. Vielen Dank!');
    }
  }, [orderIdNumber]);

  useEffect(() => {
    if (Number.isNaN(orderIdNumber)) {
      return;
    }

    initializeSignalR();
    const unsubscribePayment = onOrderPaymentUpdated(handleSignalUpdate);
    const unsubscribePaid = onOrderPaid(handleSignalUpdate);

    return () => {
      unsubscribePayment();
      unsubscribePaid();
    };
  }, [handleSignalUpdate, orderIdNumber]);

  const handleRefresh = async () => {
    if (isRefreshing || Number.isNaN(orderIdNumber)) {
      return;
    }

    setIsRefreshing(true);
    try {
      await fetchPaymentData();
    } catch (error) {
      console.error('Failed to refresh payment data', error);
      setErrorMessage('Die Zahlungsdaten konnten nicht aktualisiert werden. Bitte versuche es erneut.');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRetryCardPayment = async () => {
    if (isRetryingCard || Number.isNaN(orderIdNumber)) {
      return;
    }

    setIsRetryingCard(true);
    try {
      await fetchPaymentData({ attemptCardPayment: true });
      setErrorMessage('');
    } catch (error) {
      console.error('Failed to retry card payment', error);
      setErrorMessage('Kartenzahlung konnte nicht neu gestartet werden. Bitte versuche es erneut oder zahle bar bei Abholung.');
    } finally {
      setIsRetryingCard(false);
    }
  };

  const normalizedStatus = normalizePaymentStatus(order?.payment?.status);
  const normalizedMethod = normalizePaymentMethod(order?.payment?.method);
  const paymentLabel = getPaymentStatusLabel(normalizedStatus, normalizedMethod);
  const badgeClass = getPaymentBadgeClass(normalizedStatus);
  const statusHint = getPaymentStatusHint(normalizedStatus, normalizedMethod);
  const paymentCompleted = isPaymentCompleted(order?.payment?.status);
  const stripePromise = useMemo(() => (publishableKey ? loadStripe(publishableKey) : null), [publishableKey]);
  const publishableKeyMissing = !stripePromise && normalizedMethod === 'Card' && !isLoadingPublishableKey;
  const isCardFallback = order?.payment?.failureCode === CARD_PAYMENT_FALLBACK_CODE;
  const shouldShowRefresh =
    normalizedMethod === 'Card' &&
    !isCardFallback &&
    !paymentCompleted &&
    !publishableKeyMissing &&
    !isLoadingPublishableKey;
  const primaryAlert = useMemo(() => {
    if (errorMessage) {
      return { type: 'error', text: errorMessage };
    }

    if (isCardFallback) {
      return { type: 'warning', text: cardFallbackMessage };
    }

    if (infoMessage) {
      return { type: 'info', text: infoMessage };
    }

    return null;
  }, [cardFallbackMessage, errorMessage, infoMessage, isCardFallback]);
  const shouldShowStatusHint = !!statusHint && !isCardFallback;
  const shouldShowFailureDetails = !!order?.payment?.failureMessage && !isCardFallback;

  const elementsOptions = useMemo(() => {
    if (!paymentIntent?.clientSecret) {
      return undefined;
    }

    return {
      clientSecret: paymentIntent.clientSecret,
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#f4b400',
          fontFamily: '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        },
      },
    };
  }, [paymentIntent?.clientSecret]);

  const showPaymentForm = !paymentCompleted && !!paymentIntent?.clientSecret && !!stripePromise && !publishableKeyMissing;
  const shouldShowProcessingHint =
    !paymentCompleted && !showPaymentForm && !publishableKeyMissing && !isLoadingPublishableKey;

  return (
    <div className="card-payment-page">
      <Header cartItemCount={0} />
      <main className="card-payment-page__main">
        <div className="card-payment-page__container">
          <h1 className="card-payment-page__title">Kartenzahlung abschließen</h1>
          {isLoading ? (
            <div className="card-payment-page__loading">
              <div className="card-payment-page__spinner" aria-hidden="true"></div>
              <span>Wir laden deine Zahlungsdaten...</span>
            </div>
          ) : (
            <>
              {primaryAlert && (
                <div className={`card-payment-page__alert card-payment-page__alert--${primaryAlert.type}`}>
                  {primaryAlert.text}
                </div>
              )}
              {order && (
                <div className="card-payment-page__summary">
                  <div className="card-payment-page__summary-row">
                    <span>Bestellnummer</span>
                    <strong>#{order.id}</strong>
                  </div>
                  <div className="card-payment-page__summary-row">
                    <span>Gesamtsumme</span>
                    <strong>{Number(order.totalPrice ?? 0).toFixed(2)} €</strong>
                  </div>
                  <div className="card-payment-page__summary-row card-payment-page__summary-row--badge">
                    <span>Zahlungsstatus</span>
                    <span className={`payment-badge ${badgeClass}`}>{paymentLabel}</span>
                  </div>
                  {shouldShowStatusHint && (
                    <div className="card-payment-page__hint">{statusHint}</div>
                  )}
                  {shouldShowFailureDetails && (
                    <div className="card-payment-page__hint card-payment-page__hint--error">
                      {order.payment.failureMessage}
                    </div>
                  )}
                </div>
              )}
              {publishableKeyMissing && (
                <div className="card-payment-page__alert card-payment-page__alert--error">
                  Kein Stripe Publishable Key konfiguriert. Bitte hinterlege <code>REACT_APP_STRIPE_PUBLISHABLE_KEY</code>
                  oder <code>Payments:Stripe:PublishableKey</code>.
                </div>
              )}
              {showPaymentForm && elementsOptions && (
                <Elements stripe={stripePromise} options={elementsOptions}>
                  <CardPaymentForm
                    orderId={orderIdNumber}
                    isConfirming={isConfirming}
                    setIsConfirming={setIsConfirming}
                    setErrorMessage={setErrorMessage}
                    setInfoMessage={setInfoMessage}
                    refreshPaymentData={fetchPaymentData}
                  />
                </Elements>
              )}
              {shouldShowProcessingHint && (
                <div className="card-payment-page__hint">
                  Die Zahlung wird verarbeitet. Bitte aktualisiere den Status nach kurzer Zeit erneut.
                </div>
              )}
              <div className="card-payment-page__actions">
                {isCardFallback && !paymentCompleted && (
                  <div className="card-payment-page__fallback-actions">
                    <button
                      type="button"
                      className="card-payment-page__fallback-retry"
                      onClick={handleRetryCardPayment}
                      disabled={isRetryingCard || isRefreshing || isConfirming || isLoading}
                    >
                      {isRetryingCard ? 'Kartenzahlung wird neu gestartet...' : 'Kartenzahlung erneut versuchen'}
                    </button>
                    <button
                      type="button"
                      className="card-payment-page__fallback-secondary"
                      onClick={() => navigate('/success', { state: { orderId: order?.id } })}
                      disabled={isConfirming || isRefreshing}
                    >
                      Bestellung als Barzahlung fortsetzen
                    </button>
                  </div>
                )}
                {shouldShowRefresh && (
                  <button
                    type="button"
                    className="card-payment-page__refresh"
                    onClick={handleRefresh}
                    disabled={isRefreshing || isConfirming || isLoading}
                  >
                    {isRefreshing ? 'Aktualisieren...' : 'Zahlungsstatus aktualisieren'}
                  </button>
                )}
                {paymentCompleted && (
                  <button
                    type="button"
                    className="card-payment-page__success"
                    onClick={() => navigate('/success', { state: { orderId: order?.id } })}
                  >
                    Weiter zur Bestellbestätigung
                  </button>
                )}
                <Link className="card-payment-page__link" to="/my-orders">
                  Zu meinen Bestellungen
                </Link>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default CardPaymentPage;
