import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './ProductDetailPage.css';
import Header from '../components/Header';
import BottomNavbar from '../components/BottomNavbar';
import IngredientToggleList from '../components/IngredientToggleList';
import { getCart, addToCart } from '../services/cartService';

const ProductDetailPage = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch product details
  useEffect(() => {
    const fetchProductDetails = async () => {
      setIsLoading(true);
      try {
        // Simulate API call with timeout
        setTimeout(() => {
          // Mock data
          const mockProduct = {
            id: 1,
            name: 'Klassischer Döner',
            description: 'Unser traditioneller Döner mit frischem Gemüse und hausgemachter Sauce. Hergestellt aus hochwertigem Fleisch und frisch gebackenem Brot.',
            price: 6.50,
            category: 'doner',
            imageUrl: 'https://images.unsplash.com/photo-1633896949673-1eb9d131a9b4?q=80&w=2574&auto=format&fit=crop'
          };
          
          const mockIngredients = [
            { ingredientId: 1, name: 'Fleisch', isDefault: true, extraPrice: 0 },
            { ingredientId: 2, name: 'Salat', isDefault: true, extraPrice: 0 },
            { ingredientId: 3, name: 'Tomaten', isDefault: true, extraPrice: 0 },
            { ingredientId: 4, name: 'Zwiebeln', isDefault: true, extraPrice: 0 },
            { ingredientId: 5, name: 'Knoblauchsauce', isDefault: true, extraPrice: 0 },
            { ingredientId: 6, name: 'Kräutersauce', isDefault: false, extraPrice: 0 },
            { ingredientId: 7, name: 'Scharfe Sauce', isDefault: false, extraPrice: 0 },
            { ingredientId: 8, name: 'Extra Käse', isDefault: false, extraPrice: 1.00 },
            { ingredientId: 9, name: 'Extra Fleisch', isDefault: false, extraPrice: 2.00 }
          ];
          
          setProduct(mockProduct);
          setIngredients(mockIngredients);
          
          // Initialize selected ingredients with defaults
          const defaultIngredients = mockIngredients
            .filter(ingredient => ingredient.isDefault)
            .map(ingredient => ({
              ingredientId: ingredient.ingredientId,
              name: ingredient.name,
              modificationType: 'Default'
            }));
          
          setSelectedIngredients(defaultIngredients);
          setIsLoading(false);
        }, 1000);
      } catch (error) {
        console.error('Fehler beim Laden der Produktdetails:', error);
        setIsLoading(false);
      }
    };

    fetchProductDetails();
  }, [productId]);

  // Get cart items
  useEffect(() => {
    setCartItems(getCart());
  }, []);

  // Handle ingredient toggle
  const handleIngredientToggle = (ingredient) => {
    const isSelected = selectedIngredients.some(
      item => item.ingredientId === ingredient.ingredientId
    );
    
    if (isSelected) {
      // Remove ingredient
      setSelectedIngredients(selectedIngredients.filter(
        item => item.ingredientId !== ingredient.ingredientId
      ));
    } else {
      // Add ingredient
      setSelectedIngredients([
        ...selectedIngredients,
        {
          ingredientId: ingredient.ingredientId,
          name: ingredient.name,
          modificationType: ingredient.isDefault ? 'Default' : 'Added',
          extraPrice: ingredient.extraPrice
        }
      ]);
    }
  };

  // Calculate total price
  const calculateTotalPrice = () => {
    if (!product) return 0;
    
    const extraIngredientsCost = selectedIngredients
      .filter(item => item.modificationType === 'Added')
      .reduce((sum, item) => sum + (item.extraPrice || 0), 0);
    
    return product.price + extraIngredientsCost;
  };

  // Handle add to cart
  const handleAddToCart = () => {
    if (!product) return;
    
    // Format ingredient modifications for cart
    const ingredientModifications = selectedIngredients
      .filter(item => item.modificationType !== 'Default')
      .map(item => ({
        ingredientId: item.ingredientId,
        ingredientName: item.name,
        modificationType: item.modificationType
      }));
    
    // Add to cart with modifications
    addToCart({
      ...product,
      ingredientModifications,
      price: calculateTotalPrice()
    });
    
    // Navigate to cart page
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
                <p className="product-detail__price">{calculateTotalPrice().toFixed(2)} €</p>
              </div>
              
              <p className="product-detail__description">{product.description}</p>
              
              <div className="product-detail__ingredients">
                <IngredientToggleList 
                  ingredients={ingredients}
                  selectedIngredients={selectedIngredients}
                  onToggle={handleIngredientToggle}
                />
              </div>
            </div>
            
            <div className="product-detail__footer">
              <button 
                className="product-detail__add-btn"
                onClick={handleAddToCart}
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
