import React, { useEffect, useState } from 'react';
import './MyOrdersPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import { OrdersClient } from "../web-api-client.ts";

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      if (!sessionId) {
        console.error('SessionId not found.');
        return;
      }

      const client = new OrdersClient();
      const result = await client.getOrdersBySessionId(sessionId);
      setOrders(result.orderItems || []);
      setTotalPrice(result.totalPriceOfAllOrders || 0);
    } catch (error) {
      console.error('Fehler beim Laden der Bestellungen:', error);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0: return '⏳ Offen';
      case 1: return '🍳 In Vorbereitung';
      case 2: return '✅ Bereit zur Abholung';
      case 3: return '🚚 Abgeholt';
      case 4: return '❌ Storniert';
      default: return '❓ Unbekannt';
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
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div>
                    <span className="order-id">Bestellnr: {order.id}</span>
                    <span className="order-date">
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString()
                        : 'Datum unbekannt'}
                    </span>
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
                  {order.items.map((item, index) => (
                    <li key={index} className="order-item">
                      <span>{item.quantity}× {item.productName}</span>
                      <span>
                        {(item.unitPrice * item.quantity).toFixed(2)} €
                      </span>
                    </li>
                  ))}
                </ul>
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
