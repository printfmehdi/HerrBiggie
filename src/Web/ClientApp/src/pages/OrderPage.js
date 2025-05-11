import React, { useEffect, useState } from 'react';
import { getCart, clearCart } from '../services/cartService';
import { OrdersClient, CreateOrderCommand } from '../../web-api-client';

export default function OrderPage() {
  const [cart, setCart] = useState([]);

  useEffect(() => {
    setCart(getCart());
  }, []);

  const handleOrder = async () => {
    if (cart.length === 0) {
      alert('Ihr Warenkorb ist leer!');
      return;
    }

    const client = new OrdersClient();
    const sessionId = localStorage.getItem('sessionId') ?? crypto.randomUUID();
    localStorage.setItem('sessionId', sessionId);

    const items = cart.map(item => ({
      productId: item.id,
      quantity: item.quantity
    }));

    const command = CreateOrderCommand.fromJS({
      sessionId: sessionId,
      items: items
    });

    try {
      const orderId = await client.createOrder(command);
      console.log('Bestellung erfolgreich! Order ID:', orderId);
      clearCart();
      window.location.href = '/success';
    } catch (error) {
      console.error('Fehler beim Bestellen:', error);
      alert('Es gab ein Problem bei der Bestellung.');
    }
  };

  return (
    <div className="container mt-4">
      <h1>Ihr Warenkorb</h1>
      {cart.length === 0 ? (
        <p>Ihr Warenkorb ist leer.</p>
      ) : (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Produkt</th>
                <th>Menge</th>
                <th>Preis</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{item.quantity}</td>
                  <td>{(item.price * item.quantity).toFixed(2)} €</td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-success" onClick={handleOrder}>
            Bestellung abschicken
          </button>
        </div>
      )}
    </div>
  );
}
