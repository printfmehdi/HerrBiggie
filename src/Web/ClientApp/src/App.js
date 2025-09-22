import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import SuccessPage from './pages/SuccessPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import MyOrdersPage from './pages/MyOrdersPage';
import CardPaymentPage from './pages/CardPaymentPage';

function App() {
  return (
    <>
      <a href="#main-content" className="skip-to-content">
        Zum Hauptinhalt springen
      </a>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/product/:productId" element={<ProductDetailPage />} />
        <Route path="/order" element={<CartPage />} />
        <Route path="/payment/:orderId" element={<CardPaymentPage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="/my-orders" element={<MyOrdersPage />} />
      </Routes>
      <ToastContainer position="bottom-center" autoClose={2000} hideProgressBar />
    </>
  );
}

export default App;
