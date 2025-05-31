import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import SuccessPage from './pages/SuccessPage';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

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
        <Route path="/success" element={<SuccessPage />} />
      </Routes>
      <ToastContainer position="bottom-center" autoClose={2000} hideProgressBar />
    </>
  );
}

export default App;
