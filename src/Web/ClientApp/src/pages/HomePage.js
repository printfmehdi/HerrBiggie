import { useState, useEffect, useRef } from 'react';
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
import { initializeSignalR, onProductAvailabilityUpdated } from '../services/signalRService';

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
  ];

  // 🔥 Hero-Bilder (Unsplash)
  const heroImages = [
    "https://images.unsplash.com/photo-1504113888839-1c8eb50233d3?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1516685018646-549198525c1b?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1496116218417-1a781b1c416c?q=80&w=1600&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1600&auto=format&fit=crop"
  ];

  const [heroIndex, setHeroIndex] = useState(0);
  const [heroNext, setHeroNext] = useState(1);
  const [fade, setFade] = useState(false);

  // Hintergrund automatisch wechseln
  useEffect(() => {
    // Preload
    heroImages.forEach(src => { const img = new Image(); img.src = src; });

    const intervalMs = 6000;
    const durationMs = 900;

    let t1, t2;
    t1 = setInterval(() => {
      setFade(true);
      t2 = setTimeout(() => {
        setHeroIndex(i => (i + 1) % heroImages.length);
        setHeroNext(n => (n + 1) % heroImages.length);
        setFade(false);
      }, durationMs);
    }, intervalMs);

    return () => {
      clearInterval(t1);
      clearTimeout(t2);
    };
  }, []);

  // Produkte laden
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

  // Warenkorb laden
  useEffect(() => {
    setCartItems(getCart());
  }, []);

  useEffect(() => {
    initializeSignalR();

    const unsubscribe = onProductAvailabilityUpdated(({ productId, isAvailable }) => {
      setProducts(prev => prev.map(product => (
        product.id === productId
          ? { ...product, isAvailable }
          : product
      )));
    });

    return () => unsubscribe();
  }, []);

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(product => product.categoryName === activeCategory);

  const handleAddToCart = (product) => {
    addToCart(product);
    setCartItems(getCart());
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
          <div
            className="hero-bg hero-bg--current"
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.35)), url(${heroImages[heroIndex]})` }}
          />
          <div
            className={`hero-bg hero-bg--next ${fade ? 'is-visible' : ''}`}
            style={{ backgroundImage: `linear-gradient(rgba(0,0,0,.35), rgba(0,0,0,.35)), url(${heroImages[heroNext]})` }}
          />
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
