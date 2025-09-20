import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './CartPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import ShoppingCartItem from '../components/ShoppingCartItem';
import TotalPriceSummary from '../components/TotalPriceSummary';
import { getCart, saveCart, clearCart } from '../services/cartService';
import { OrdersClient, ModificationType, PaymentMethod, PortionSize } from "../web-api-client.ts";

const CartPage = () => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [isProcessingCash, setIsProcessingCash] = useState(false);
  const [isProcessingCard, setIsProcessingCard] = useState(false);
  const [voucherCode, setVoucherCode] = useState('');
  const [voucherMessage, setVoucherMessage] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState(0);
  const [isApplyingVoucher, setIsApplyingVoucher] = useState(false);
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

    setIsApplyingVoucher(true);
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
    } finally {
      setIsApplyingVoucher(false);
    }
  };

  const resolveModificationType = (value) => {
    if (value === ModificationType.Added || value === 'Added' || value === 1) {
      return ModificationType.Added;
    }

    return ModificationType.Removed;
  };

  const resolvePortionSize = (value) => {
    if (value === PortionSize.Small || value === 'Small' || value === 1) {
      return PortionSize.Small;
    }

    if (value === PortionSize.Large || value === 'Large' || value === 2) {
      return PortionSize.Large;
    }

    if (value === PortionSize.ExtraLarge || value === 'ExtraLarge' || value === 3) {
      return PortionSize.ExtraLarge;
    }

    return PortionSize.Normal;
  };

  const resetCartState = () => {
    clearCart();
    setCartItems([]);
    setVoucherCode('');
    setVoucherMessage('');
    setDiscountPercentage(0);
    setIsApplyingVoucher(false);
    setCustomerNote('');
  };

  const submitOrder = async (paymentMethod) => {
    const client = new OrdersClient(process.env.REACT_APP_API_BASE_URL);

    const orderItems = cartItems.map(item => ({
      productId: item.id,
      quantity: item.quantity,
      ingredientModifications: (item.ingredientModifications ?? []).map(mod => ({
        ingredientId: mod.ingredientId,
        modificationType: resolveModificationType(mod.modificationType),
      })),
      isVeggie: item.isVeggie ?? false,
      portionSize: resolvePortionSize(item.portionSize),
    }));

    const command = {
      voucherCode: discountPercentage > 0 ? voucherCode : undefined,
      customerNote: customerNote.trim() || undefined,
      paymentMethod,
      orderItems,
    };

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Timeout: Server antwortet nicht')), 5000)
    );

    const orderId = await Promise.race([
      client.createOrder(command),
      timeoutPromise,
    ]);

    resetCartState();

    return orderId;
  };

  const handleCashCheckout = async () => {
    if (cartItems.length === 0) return;

    if (voucherCode && discountPercentage === 0) {
      const ok = await applyVoucher();
      if (!ok) {
        return;
      }
    }

    setIsProcessingCash(true);

    try {
      const orderId = await submitOrder(PaymentMethod.Cash);
      console.log('✅ Bestellung (Bar) erfolgreich! Order ID:', orderId);
      navigate('/success', { state: { orderId } });
    } catch (error) {
      console.error('❌ Fehler beim Bestellen (Bar):', error?.message || error);
      alert('Leider ist ein Fehler aufgetreten oder der Server antwortet nicht.');
    } finally {
      setIsProcessingCash(false);
    }
  };

  const handleCardCheckout = async () => {
    if (cartItems.length === 0) return;

    if (voucherCode && discountPercentage === 0) {
      const ok = await applyVoucher();
      if (!ok) {
        return;
      }
    }

    setIsProcessingCard(true);

    try {
      const orderId = await submitOrder(PaymentMethod.Card);
      console.log('✅ Bestellung (Karte) angelegt! Order ID:', orderId);
      navigate(`/payment/${orderId}`, { state: { orderId } });
    } catch (error) {
      console.error('❌ Fehler beim Bestellen (Karte):', error?.message || error);
      alert('Leider ist ein Fehler aufgetreten oder der Server antwortet nicht.');
    } finally {
      setIsProcessingCard(false);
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
                  onPayWithCard={handleCardCheckout}
                  onPayWithCash={handleCashCheckout}
                  isProcessingCard={isProcessingCard}
                  isProcessingCash={isProcessingCash}
                  voucherCode={voucherCode}
                  onVoucherChange={handleVoucherChange}
                  onVoucherApply={applyVoucher}
                  voucherMessage={voucherMessage}
                  discountPercentage={discountPercentage}
                  isApplyingVoucher={isApplyingVoucher}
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
