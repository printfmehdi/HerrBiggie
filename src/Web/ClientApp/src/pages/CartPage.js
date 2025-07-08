import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import ShoppingCartItem from '../components/ShoppingCartItem';
import TotalPriceSummary from '../components/TotalPriceSummary';
import { getCart, saveCart, clearCart } from '../services/cartService';
import { OrdersClient, CreateOrderCommand, ModificationType } from "../web-api-client.ts";

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');

  // Get cart items
  useEffect(() => {
    setCartItems(getCart());
  }, []);

  // Handle increase quantity
  const handleIncrease = (cartItemId) => {
    const updatedCart = cartItems.map(item =>
      item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
    );
    saveCart(updatedCart);
    setCartItems(updatedCart);
  };

  // Handle decrease quantity
  const handleDecrease = (cartItemId) => {
    const updatedCart = cartItems
      .map(item =>
        item.cartItemId === cartItemId ? { ...item, quantity: item.quantity - 1 } : item
      )
      .filter(item => item.quantity > 0);
    saveCart(updatedCart);
    setCartItems(updatedCart);
  };

  // Handle remove item
  const handleRemove = (cartItemId) => {
    const updatedCart = cartItems.filter(item => item.cartItemId !== cartItemId);
    saveCart(updatedCart);
    setCartItems(updatedCart);
  };

  // Handle checkout
const handleCheckout = async () => {
  if (cartItems.length === 0) return;

  setIsCheckingOut(true);

  const client = new OrdersClient();

  const orderItems = cartItems.map(item => ({
    productId: item.id,
    quantity: item.quantity,
    ingredientModifications: (item.ingredientModifications ?? []).map(mod => ({
      ingredientId: mod.ingredientId,
      modificationType: mod.modificationType === 'Added'
        ? 1
        : 0
    }))
  }));

  const command = CreateOrderCommand.fromJS({
    voucherCode: voucherCode || undefined,
    orderItems: orderItems
  });

  // 👉 Timeout: Max. 5 Sekunden warten
  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timeout: Server antwortet nicht')), 5000)
  );

  try {
    const orderId = await Promise.race([
      client.createOrder(command),
      timeoutPromise
    ]);

    console.log('✅ Bestellung erfolgreich! Order ID:', orderId);
    clearCart();
    setVoucherCode('');
    navigate('/success');
  } catch (error) {
    console.error('❌ Fehler beim Bestellen:', error.message);

    alert('Leider ist ein Fehler aufgetreten oder der Server antwortet nicht.');
  } finally {
    setIsCheckingOut(false);
  }
};

  return (
    <div className="cart-page">
      <Header cartItemCount={cartItems.length} />
      
      <main className="cart-page__main">
        <div className="cart-page__header">
          <h1 className="cart-page__title">Warenkorb</h1>
        </div>
        
        <div className="cart-page__content">
          {cartItems.length === 0 ? (
            <div className="cart-page__empty">
              <p>Ihr Warenkorb ist leer.</p>
              <button 
                className="cart-page__continue-btn"
                onClick={() => navigate('/')}
              >
                Zum Menü
              </button>
            </div>
          ) : (
            <div className="cart-page__layout">
              <div className="cart-page__items">
                {cartItems.map(item => (
                  <ShoppingCartItem
                    key={item.cartItemId}
                    item={item}
                    onIncrease={handleIncrease}
                    onDecrease={handleDecrease}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
              
              <div className="cart-page__summary">
                <TotalPriceSummary
                  items={cartItems}
                  onCheckout={handleCheckout}
                  isLoading={isCheckingOut}
                  voucherCode={voucherCode}
                  onVoucherChange={setVoucherCode}
                />
              </div>
            </div>
          )}
        </div>
      </main>
      
      <BottomNavbar cartItemCount={cartItems.length} />
    </div>
  );
};

export default CartPage;
