import React, { useEffect, useState } from 'react';
import './MyOrdersPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import { OrdersClient } from "../web-api-client.ts";
import { initializeSignalR, onOrderUpdated } from '../services/signalRService';

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    initializeSignalR();
    const unsubscribe = onOrderUpdated(order => {
      setOrders(prev => prev.map(o => o.id === order.id ? { ...o, status: order.status } : o));
    });
    return () => unsubscribe();
  }, []);

  const fetchOrders = async () => {
    try {
      const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);
      const result = await client.getOrdersBySessionId();
      setOrders(result.orderItems || []);
      setTotalPrice(result.totalPriceOfAllOrders || 0);
    } catch (error) {
      console.error('Fehler beim Laden der Bestellungen:', error);
    }
  };

  const getStatusText = (status) => {
    const value =
      typeof status === 'number'
        ? ['Pending', 'Preparing', 'Ready', 'PickedUp', 'Cancelled'][status]
        : status;

    switch (value) {
      case 'Pending':
        return '⏳ Offen';
      case 'Preparing':
        return '🍳 In Vorbereitung';
      case 'Ready':
        return '✅ Bereit zur Abholung';
      case 'PickedUp':
        return '🚚 Abgeholt';
      case 'Cancelled':
        return '❌ Storniert';
      default:
        return '❓ Unbekannt';
    }
  };

  return (
    <div className="orders-page">
      <Header cartItemCount={0} />

      <main className="orders-main">
        <h1 className="orders-title">Meine Bestellungen</h1>
        {orders.length === 0 ? (
          <p className="orders-empty">Keine Bestellungen gefunden.</p>
        ) : (
          <div className="orders-list">
            {[...orders].reverse().map((order) => (
              <div
                key={order.id}
                className={`order-card ${
                  [3, 4].includes(order.status) ? 'order-card--done' : ''
                }`}
              >
                <div className="order-header">
                  <div>
                    <span className="order-id">Bestellnr: {order.id}</span>
                  </div>
                  <span
                    className={`order-status ${getStatusText(order.status)
                      .toLowerCase()
                      .replace(/\s/g, '-')}`}
                  >
                    {getStatusText(order.status)}
                  </span>
                </div>
                <ul className="order-items">
                  {order.items.map((item, index) => {
                    const portionSizeLabels = {
                      Small: 'Klein',
                      Normal: 'Normal',
                      Large: 'Groß',
                      ExtraLarge: 'Extra Groß'
                    };

                    return (
                      <li key={index} className="order-item">
                        <div className="order-item-main">
                          <span>{item.quantity}× {item.productName}</span>
                          <span>{(item.unitPrice * item.quantity).toFixed(2)} €</span>
                        </div>
                        {(item.isVeggie || (item.portionSize && item.portionSize !== 'Normal') || (item.ingredientModifications && item.ingredientModifications.length > 0)) && (
                          <ul className="order-item-mods">
                            {item.isVeggie && (
                              <li className="order-item-mod">Veggie</li>
                            )}
                           {(() => {
                              const ps = item.portionSize;

                              const portionText =
                                ps === undefined || ps === null
                                  ? null
                                  : typeof ps === 'number'
                                    ? ({ 0: null, 1: 'Klein', 2: 'Groß', 3: 'Extra Groß' }[ps] ?? null)
                                    : ({ Normal: null, Small: 'Klein', Large: 'Groß', ExtraLarge: 'Extra Groß' }[ps] ?? null);

                              return portionText ? (
                                <li className="order-item-mod portion-label">{portionText}</li>
                              ) : null;
                            })()}
                            {item.ingredientModifications && item.ingredientModifications.map((mod, idx) => (
                              <li key={idx} className="order-item-mod">
                                {mod.modificationType === 1 ? 'Extra' : 'Ohne'} {mod.ingredientName}
                                {mod.extraPrice ? ` (+${mod.extraPrice.toFixed(2)} €)` : ''}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {order.customerNote && (
                  <div className="order-note">
                    <strong>Hinweis:</strong> {order.customerNote}
                  </div>
                )}
                <div className="order-total">
                  <span>Gesamt:</span>
                  <strong>
                    {(order.totalPrice || 0).toFixed(2)} €
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNavbar cartItemCount={0} />
    </div>
  );
};

export default MyOrdersPage;
