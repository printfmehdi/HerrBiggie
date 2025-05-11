import React, { useEffect, useState } from 'react';
import { OrdersClient } from '../web-api-client.ts';

export default function MyOrdersPage() {
  const [items, setItems] = useState([]);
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

        // Wichtig: wir müssen alle "items" aus allen "orderItems" extrahieren!
        const allItems = result.orderItems.flatMap(order => order.items);

        setItems(allItems);
        setTotalPrice(result.totalPriceOfAllOrders);
      } catch (error) {
        console.error('Failed to fetch orders:', error);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="container mt-4">
      <h1>Meine Bestellten Produkte</h1>

      {items.length === 0 ? (
        <p>Sie haben noch keine Produkte bestellt.</p>
      ) : (
        <>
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
              {items.map((item, index) => (
                <tr key={index}>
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

          <div className="text-end mt-3">
            <h4>Gesamtsumme: {totalPrice.toFixed(2)} €</h4>
          </div>
        </>
      )}
    </div>
  );
}
