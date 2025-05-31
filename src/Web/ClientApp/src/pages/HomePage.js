import { useState, useEffect } from 'react';
import './HomePage.css';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import { getCart, addToCart } from '../services/cartService';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Categories for filter
  const categories = [
    { id: 'all', name: 'Alle' },
    { id: 'doner', name: 'Döner' },
    { id: 'pizza', name: 'Pizza' },
    { id: 'salate', name: 'Salate' },
    { id: 'getranke', name: 'Getränke' }
  ];

  // Fetch products
  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        // Simulate API call with timeout
        setTimeout(() => {
          // Mock data
          const mockProducts = [
            {
              id: 1,
              name: 'Klassischer Döner',
              description: 'Unser traditioneller Döner mit frischem Gemüse und hausgemachter Sauce',
              price: 6.50,
              category: 'doner',
              imageUrl: 'https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop'
            },
            {
              id: 2,
              name: 'Veganer Döner',
              description: 'Pflanzliche Alternative mit Falafel und extra Gemüse',
              price: 7.00,
              category: 'doner',
              imageUrl: 'https://images.unsplash.com/photo-1570461226513-e08b58a52c53?q=80&w=2674&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
            },
            {
              id: 3,
              name: 'Döner Box',
              description: 'Döner Fleisch mit Pommes und Sauce in einer praktischen Box',
              price: 7.50,
              category: 'doner',
              imageUrl: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?q=80&w=2574&auto=format&fit=crop'
            },
            {
              id: 4,
              name: 'Margherita Pizza',
              description: 'Klassische Pizza mit Tomatensoße und Mozzarella',
              price: 8.50,
              category: 'pizza',
              imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2670&auto=format&fit=crop'
            },
            {
              id: 5,
              name: 'Gemischter Salat',
              description: 'Frischer Salat mit verschiedenem Gemüse und Dressing nach Wahl',
              price: 5.50,
              category: 'salate',
              imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=2670&auto=format&fit=crop'
            },
            {
              id: 6,
              name: 'Cola',
              description: 'Erfrischendes Getränk, 0.5L',
              price: 2.50,
              category: 'getranke',
              imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=2574&auto=format&fit=crop'
            }
          ];
          
          setProducts(mockProducts);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Fehler beim Laden der Produkte:', error);
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Get cart items
  useEffect(() => {
    setCartItems(getCart());
  }, []);

  // Filter products by category
  const filteredProducts = activeCategory === 'all' 
    ? products 
    : products.filter(product => product.category === activeCategory);

  // Handle add to cart
  const handleAddToCart = (product) => {
      addToCart(product);
      setCartItems(getCart()); // UI aktualisieren
      toast.success(`${product.name} wurde zum Warenkorb hinzugefügt!`);
      console.log('Zum Warenkorb hinzugefügt:', product);
  };

  // Handle customize
  const handleCustomize = (product) => {
    // This would navigate to product detail/customize page
    console.log('Customize:', product);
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
