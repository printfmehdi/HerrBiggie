import React, { useEffect, useState } from 'react';
import { OrdersClient } from '../web-api-client.ts';
import { OrderItemsClient } from '../web-api-client.ts';

export default function MyOrdersPage() {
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
      setOrders(result.orderItems);
      setTotalPrice(result.totalPriceOfAllOrders);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const handleUpdateQuantity = async (orderItemId, newQuantity) => {
    if (newQuantity <= 0) return;

    try {
      const client = new OrderItemsClient();
      await client.updateOrderItemQuantity(orderItemId,  {
      orderItemId,
      newQuantity
    });
      await fetchOrders();
    } catch (error) {
      console.error('Fehler beim Aktualisieren der Menge:', error);
    }
  };

  const handleDeleteOrderItem = async (orderItemId) => {
    try {
      const client = new OrderItemsClient();
      await client.deleteOrderItem(orderItemId);
      await fetchOrders();
    } catch (error) {
      console.error('Fehler beim Löschen des OrderItems:', error);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      const client = new OrdersClient();
      await client.deleteOrder(orderId);
      await fetchOrders();
    } catch (error) {
      console.error('Fehler beim Löschen der Bestellung:', error);
    }
  };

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
            <div key={orderIndex} className="mb-5 border p-3 rounded">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <h5>Bestellung #{order.id} – Status: {getStatusIconText(order.status)}</h5>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteOrder(order.id)}
                >
                  ❌ Ganze Bestellung löschen
                </button>
            </div>

              <table className="table table-striped">
                <thead>
                  <tr>
                    <th>Produkt</th>
                    <th>Menge</th>
                    <th>Preis pro Stück</th>
                    <th>Gesamtpreis</th>
                    <th>Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, itemIndex) => (
                    <tr key={itemIndex}>
                      <td>{item.productName ?? "Unbekanntes Produkt"}</td>
                      <td>{item.quantity ?? 0}</td>
                      <td>{item.unitPrice?.toFixed(2)} €</td>
                      <td>
                        {item.unitPrice !== undefined && item.quantity !== undefined
                          ? (item.unitPrice * item.quantity).toFixed(2) + " €"
                          : "-"}
                      </td>
                      <td>
                        <div className="btn-group">
                          <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </button>
                          <button
                            className="btn btn-outline-secondary btn-sm"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => handleDeleteOrderItem(item.id)}
                          >
                            🗑️ Löschen
                          </button>
                        </div>
                      </td>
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
