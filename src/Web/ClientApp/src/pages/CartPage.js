import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import ShoppingCartItem from '../components/ShoppingCartItem';
import TotalPriceSummary from '../components/TotalPriceSummary';
import { getCart, saveCart, clearCart } from '../services/cartService';
import { OrdersClient, ModificationType } from "../web-api-client.ts";

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherMessage, setVoucherMessage] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [customerNote, setCustomerNote] = useState('');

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

  const handleVoucherChange = (code) => {
    setVoucherCode(code);
    setVoucherMessage('');
    setDiscountPercentage(0);
  };

const applyVoucher = async () => {
  if (!voucherCode) return false;
  try {
    const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);
    const data = await client.validateVoucher(voucherCode);
    const discount = data.discountPercentage || 0;

    if (discount > 0) {
      setVoucherMessage(`${discount}% Rabatt angewendet`);
      setDiscountPercentage(discount);
      return true;
    } else {
      setVoucherMessage('Voucher is invalid or expired');
      setDiscountPercentage(0);
      return false;
    }
  } catch (err) {
    console.error('Voucher invalid:', err);
    setVoucherMessage('Voucher is invalid or expired');
    setDiscountPercentage(0);
    return false;
  }
};

  // Handle checkout
const handleCheckout = async () => {
  if (cartItems.length === 0) return;

  if (voucherCode && discountPercentage === 0) {
    const ok = await applyVoucher();
    if (!ok) {
      return;
    }
  }

  const portionSizeMap = {
    Normal: 0,
    Small: 1,
    Large: 2,
    ExtraLarge: 3
  };

  setIsCheckingOut(true);

  const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);

  const orderItems = cartItems.map(item => ({
    productId: item.id,
    quantity: item.quantity,
    ingredientModifications: (item.ingredientModifications ?? []).map(mod => ({
      ingredientId: mod.ingredientId,
      modificationType: mod.modificationType === 'Added'
        ? 1
        : 0
    })),
    isVeggie: item.isVeggie ?? false,
    portionSize: portionSizeMap[item.portionSize] ?? 0 
  }));

  const command = {
    voucherCode: discountPercentage > 0 ? voucherCode : undefined,
    customerNote: customerNote.trim()  || undefined, 
    orderItems: orderItems
  };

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
    setVoucherMessage('');
    setDiscountPercentage(0);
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
                  onVoucherChange={handleVoucherChange}
                  onVoucherApply={applyVoucher}
                  voucherMessage={voucherMessage}
                  discountPercentage={discountPercentage}
                  customerNote={customerNote}
                  onCustomerNoteChange={setCustomerNote}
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
