import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import './ProductDetailPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import IngredientToggleList from '../components/IngredientToggleList';
import { getCart, addToCart } from '../services/cartService';
import { ProductsClient } from "../web-api-client.ts";
import { toast } from 'react-toastify';
import { initializeSignalR, onProductAvailabilityUpdated } from '../services/signalRService';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [product, setProduct] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isVeggie, setIsVeggie] = useState(false);
  const [portionSize, setPortionSize] = useState('Normal');

  const portionSizes = [
    { value: 'Small', label: 'Klein' },
    { value: 'Normal', label: 'Normal' },
    { value: 'Large', label: 'Groß' },
    { value: 'ExtraLarge', label: 'Extra Groß' }
  ];

  const productsClient = new ProductsClient(process.env.REACT_APP_API_BASE_URL);

  const category = (product?.categoryName || '').toLowerCase();
  const isDrink = category.includes('getr');
  const isPommes = category.includes('pommes');
  const isAvailable = product?.isAvailable !== false;

  useEffect(() => {
    const vegParam = searchParams.get('veggie');
    const sizeParam = searchParams.get('size');
    if (vegParam !== null) {
      setIsVeggie(vegParam === '1' || vegParam === 'true');
    }
    if (sizeParam) {
      setPortionSize(sizeParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      setIsLoading(true);
      try {
        const id = parseInt(productId);

        // ✅ Neue API: getProduct(id)
        const foundProduct = await productsClient.getProduct(id);
        const fetchedIngredients = await productsClient.getIngredientsForProduct(id);

        setProduct(foundProduct);
        setIngredients(fetchedIngredients);

        const defaults = fetchedIngredients
          .filter(i => i.isDefault)
          .map(i => ({
            ingredientId: i.ingredientId,
            name: i.name,
            modificationType: 'Default',
            extraPrice: i.extraPrice
          }));

        setSelectedIngredients(defaults);
      } catch (error) {
        console.error('Fehler beim Laden:', error);
        toast.error('Produkt nicht gefunden oder konnte nicht geladen werden');
        navigate('/');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductDetails();
  }, [productId, navigate]);

  useEffect(() => {
    initializeSignalR();

    const unsubscribe = onProductAvailabilityUpdated(({ productId: updatedId, isAvailable }) => {
      setProduct(prev => {
        if (prev && prev.id === updatedId) {
          return { ...prev, isAvailable };
        }

        return prev;
      });
    });

    return () => unsubscribe();
  }, [productId]);

  useEffect(() => {
    setCartItems(getCart());
  }, []);

  const handleIngredientToggle = (ingredient) => {
    setSelectedIngredients(prev => {
      const existing = prev.find(i => i.ingredientId === ingredient.ingredientId);

      if (existing) {
        // Wenn ein Standard-Zutat abgewählt wird, merken wir uns das als
        // "Removed" anstatt den Eintrag komplett zu entfernen. Dadurch kann
        // die Bestellung korrekt an das Backend übermittelt werden.
        if (existing.modificationType === 'Default') {
          return prev.map(i =>
            i.ingredientId === ingredient.ingredientId
              ? { ...i, modificationType: 'Removed' }
              : i
          );
        }

        // Wird eine zuvor entfernte Standard-Zutat erneut ausgewählt,
        // stellen wir den Status wieder auf "Default" her.
        if (existing.modificationType === 'Removed') {
          return prev.map(i =>
            i.ingredientId === ingredient.ingredientId
              ? { ...i, modificationType: 'Default' }
              : i
          );
        }

        // Zutaten, die zusätzlich gewählt wurden, werden bei erneutem Klick
        // einfach entfernt.
        return prev.filter(i => i.ingredientId !== ingredient.ingredientId);
      }

      // Neue Zutat hinzufügen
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

  const calculateTotalPrice = () => {
    if (!product) return 0;

    const extraCost = selectedIngredients
      .filter(i => i.modificationType === 'Added')
      .reduce((sum, i) => sum + (i.extraPrice || 0), 0);
    let price = product.price + extraCost;

    if (isVeggie) {
      price -= 1;
    }

    price += portionSize === 'Small' ? -1
      : portionSize === 'Large' ? 1
      : portionSize === 'ExtraLarge' ? 2
      : 0;

    return price;
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (!isAvailable) {
      toast.info('Dieses Produkt ist momentan nicht verfügbar.');
      return;
    }

    const ingredientModifications = selectedIngredients
      .filter(item => item.modificationType !== 'Default')
      .map(item => ({
        ingredientId: item.ingredientId,
        ingredientName: item.name,
        modificationType: item.modificationType
      }));

    addToCart({
      ...product,
      ingredientModifications,
      isVeggie,
      portionSize,
      price: calculateTotalPrice()
    });

    toast.success(`${product.name} mit Zutaten wurde zum Warenkorb hinzugefügt`);
    navigate('/order');
  };

  return (
    <div className="product-detail-page">
      <Header cartItemCount={cartItems.length} />

      <main className="product-detail__main">
        {isLoading ? (
          <div className="product-detail__loading">
            <div className="product-detail__loading-spinner"></div>
            <p>Produkt wird geladen...</p>
          </div>
        ) : product ? (
          <>
            <div className="product-detail__image-container">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="product-detail__image"
                />
              ) : (
                <div className="product-detail__image-placeholder">
                  <span>🍽️</span>
                </div>
              )}
              <button
                className="product-detail__back-btn"
                onClick={() => navigate(-1)}
                aria-label="Zurück"
              >
                ←
              </button>
            </div>

            <div className="product-detail__content">
              <div className="product-detail__header">
                <h1 className="product-detail__title">{product.name}</h1>
                <p className="product-detail__price">
                  {calculateTotalPrice().toFixed(2)} €
                </p>
              </div>

              <p className="product-detail__description">{product.description}</p>

              {!isAvailable && (
                <div className="product-detail__unavailable">
                  Momentan nicht verfügbar
                </div>
              )}

              {/* <div className="product-detail__options">
                <label className="product-detail__veggie">
                  <input
                    type="checkbox"
                    checked={isVeggie}
                    onChange={(e) => setIsVeggie(e.target.checked)}
                  />
                  Veggie
                </label>

                <div className="product-detail__portion">
                  <span className="product-detail__portion-label">Größe :</span>
                  <div className="product-detail__portion-buttons">
                    {portionSizes.map(opt => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`portion-btn${portionSize === opt.value ? ' active' : ''}`}
                        onClick={() => setPortionSize(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div> */}

              {!isDrink && !isPommes && isAvailable && (
                <div className="product-detail__ingredients">
                  <IngredientToggleList
                    ingredients={ingredients}
                    selectedIngredients={selectedIngredients}
                    onToggle={handleIngredientToggle}
                  />
                </div>
              )}
            </div>

            <div className={`product-detail__footer${!isAvailable ? ' product-detail__footer--disabled' : ''}`}>
              <button
                className="product-detail__add-btn"
                onClick={handleAddToCart}
                disabled={!isAvailable}
              >
                Zum Warenkorb hinzufügen
              </button>
            </div>
          </>
        ) : (
          <div className="product-detail__not-found">
            <p>Produkt nicht gefunden.</p>
            <button
              className="product-detail__back-btn-large"
              onClick={() => navigate('/')}
            >
              Zurück zum Menü
            </button>
          </div>
        )}
      </main>

      <BottomNavbar cartItemCount={cartItems.length} />
    </div>
  );
};

export default ProductDetailPage;
