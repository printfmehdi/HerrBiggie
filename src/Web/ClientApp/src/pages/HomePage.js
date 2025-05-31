import { useState, useEffect } from 'react';
import './HomePage.css';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import { getCart, addToCart } from '../services/cartService';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ProductsClient } from "../web-api-client.ts";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const productsClient = new ProductsClient();

  const categories = [
    { id: 'all', name: 'Alle' },
    { id: 'doner', name: 'Döner' },
    { id: 'getranke', name: 'Getränke' }
  ];

  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        const result = await productsClient.getProducts();
        setProducts(result || []);
      } catch (error) {
        console.error('Fehler beim Laden der Produkte:', error);
        toast.error('Produkte konnten nicht geladen werden.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Load cart from local storage
  useEffect(() => {
    setCartItems(getCart());
  }, []);

  // Filter products by selected category
  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(product => product.categoryName === activeCategory);

  const handleAddToCart = (product) => {
    addToCart(product);
    setCartItems(getCart());
    toast.success(`${product.name} wurde zum Warenkorb hinzugefügt!`);
  };

  const handleCustomize = (product) => {
    console.log('Customize:', product);
    // Navigate to customization page if implemented
  };

  return (
    <div className="home-page">
      <Header cartItemCount={cartItems.length} />

      <main className="home-page__main">
        <div className="home-page__hero">
          <h1 className="home-page__title">HerrBeggie Menü</h1>
          <p className="home-page__subtitle">Frisch zubereitet, schnell geliefert</p>
        </div>

        <div className="home-page__category-filter">
          <div className="home-page__category-scroll">
            {categories.map(category => (
              <button
                key={category.id}
                className={`home-page__category-btn ${activeCategory === category.id ? 'home-page__category-btn--active' : ''}`}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="home-page__content">
          {isLoading ? (
            <div className="home-page__loading">
              <div className="home-page__loading-spinner"></div>
              <p>Produkte werden geladen...</p>
            </div>
          ) : (
            <>
              {filteredProducts.length === 0 ? (
                <div className="home-page__empty">
                  <p>Keine Produkte in dieser Kategorie gefunden.</p>
                </div>
              ) : (
                <div className="home-page__products">
                  {filteredProducts.map(product => (
                    <div key={product.id} className="home-page__product-item">
                      <ProductCard
                        product={product}
                        onAddToCart={handleAddToCart}
                        onCustomize={handleCustomize}
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <BottomNavbar cartItemCount={cartItems.length} />
    </div>
  );
};

export default HomePage;
