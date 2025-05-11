import React, { useEffect, useState } from 'react';
import { OrdersClient } from '../web-api-client.ts';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const sessionId = localStorage.getItem('sessionId');
        if (!sessionId) {
          console.error('SessionId not found.');
          return;
        }

        const client = new OrdersClient();
        const result = await client.getOrdersBySessionId(sessionId);

        setOrders(result.orderItems); // Speichere die Orders mit Status etc.
        setTotalPrice(result.totalPriceOfAllOrders);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      }
    };

    fetchOrders();
  }, []);

  const getStatusIconText = (status) => {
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
    <div className="container mt-4">
      <h1>Meine Bestellten Produkte</h1>

      {orders.length === 0 ? (
        <p>Sie haben noch keine Bestellungen.</p>
      ) : (
        <>
          {orders.map((order, orderIndex) => (
            <div key={orderIndex} className="mb-5">
              <h5>Bestellung #{order.id} – Status: {getStatusIconText(order.status)}</h5>
              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Produkt</th>
                    <th>Menge</th>
                    <th>Preis pro Stück</th>
                    <th>Gesamtpreis</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, itemIndex) => (
                    <tr key={itemIndex}>
                      <td>{item.productName ?? "Unbekanntes Produkt"}</td>
                      <td>{item.quantity ?? 0}</td>
                      <td>{item.unitPrice !== undefined ? item.unitPrice.toFixed(2) + " €" : "-"}</td>
                      <td>{item.unitPrice !== undefined && item.quantity !== undefined
                        ? (item.unitPrice * item.quantity).toFixed(2) + " €"
                        : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

          <div className="text-end mt-3">
            <h4>Gesamtsumme: {totalPrice.toFixed(2)} €</h4>
          </div>
        </>
      )}
    </div>
  );
}
