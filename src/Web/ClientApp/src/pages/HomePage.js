import { useState, useEffect } from 'react';
import './HomePage.css';
import ProductCard from '../components/ProductCard';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import { getCart, addToCart } from '../services/cartService';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { ProductsClient } from "../web-api-client.ts";
import IngredientToggleList from '../components/IngredientToggleList';
import { useNavigate } from 'react-router-dom';
import { useRef } from 'react';

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [customizeProduct, setCustomizeProduct] = useState(null);
  const [productIngredients, setProductIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  
  const productsClient = new ProductsClient(process.env.REACT_APP_API_BASE_URL);

 const categories = [
  { id: 'all', name: 'Alle' },
  { id: 'Fladenbrot', name: 'Fladenbrot' },
  { id: 'Dürüm', name: 'Dürüm' },
  { id: 'Box', name: 'Box' },
  { id: 'Pommes & Co', name: 'Pommes & Co' },
  { id: 'Getränke', name: 'Getränke' }, 
  // { id: 'Salate', name: 'Salate' },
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
    // toast.success(`${product.name} wurde zum Warenkorb hinzugefügt!`);
  };

  const navigate = useNavigate();

  const handleCustomize = (product, isVeggie, portionSize) => {
    const vegParam = isVeggie ? '1' : '0';
    navigate(`/product/${product.id}?veggie=${vegParam}&size=${portionSize}`);
  };

  const toggleIngredient = (ingredient) => {
    setSelectedIngredients(prev => {
      const existing = prev.find(i => i.ingredientId === ingredient.ingredientId);

      if (existing) {
        if (existing.modificationType === 'Default') {
          return prev.map(i =>
            i.ingredientId === ingredient.ingredientId
              ? { ...i, modificationType: 'Removed' }
              : i
          );
        }

        if (existing.modificationType === 'Removed') {
          return prev.map(i =>
            i.ingredientId === ingredient.ingredientId
              ? { ...i, modificationType: 'Default' }
              : i
          );
        }

        return prev.filter(i => i.ingredientId !== ingredient.ingredientId);
      }

      return [
        ...prev,
        {
          ingredientId: ingredient.ingredientId,
          name: ingredient.name,
          modificationType: ingredient.isDefault ? 'Default' : 'Added',
          extraPrice: ingredient.extraPrice
        }
      ];
    });
  };

   const scrollRef = useRef(null);

  const scrollBy = (px) => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: px, behavior: 'smooth' });
  };

  return (
    <div className="home-page">
      <Header cartItemCount={cartItems.length} />

      <main className="home-page__main">
        <div className="home-page__hero">
          <p className="home-page__subtitle">Frisch zubereitet, schnell geliefert</p>
        </div>

        <div className="home-page__category-filter">
        <button className="cat-arrow left" onClick={() => scrollBy(-220)} aria-label="Left">‹</button>

        <div className="home-page__category-scroll" ref={scrollRef}>
          {categories.map(c => (
            <button
              key={c.id}
              className={`home-page__category-btn ${activeCategory === c.id ? 'home-page__category-btn--active' : ''}`}
              onClick={() => setActiveCategory(c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>

        <button className="cat-arrow right" onClick={() => scrollBy(220)} aria-label="Right">›</button>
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
        {customizeProduct && (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{customizeProduct.name} – Zutaten</h2>

        <IngredientToggleList
          ingredients={productIngredients}
          selectedIngredients={selectedIngredients}
          onToggle={toggleIngredient}
        />

        <button
          onClick={() => {
            const ingredientModifications = selectedIngredients
              .filter(i => i.modificationType !== 'Default')
              .map(i => ({
                ingredientId: i.ingredientId,
                ingredientName: i.name,
                modificationType: i.modificationType
              }));

            addToCart({
              ...customizeProduct,
              ingredientModifications
            });
            setCartItems(getCart());
            toast.success(`${customizeProduct.name} mit Zutaten hinzugefügt!`);
            setCustomizeProduct(null);
          }}
        >
          Hinzufügen & Schließen
        </button>

        <button onClick={() => setCustomizeProduct(null)}>Abbrechen</button>
      </div>
    </div>
  )}
      <BottomNavbar cartItemCount={cartItems.length} />
    </div>
  );
};

export default HomePage;
