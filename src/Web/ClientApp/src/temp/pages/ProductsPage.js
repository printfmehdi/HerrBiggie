import React, { useEffect, useState } from 'react';
import { ProductsClient } from '../web-api-client.ts';
import { addToCart } from '../services/cartService';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [modifications, setModifications] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let client = new ProductsClient('https://herrbiggie-backend.onrender.com');
        const data = await client.getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, []);

  const openIngredientModal = async (product) => {
    setSelectedProduct(product);
    setModifications([]);
    setShowModal(true);

    try {
      const response = await fetch(`/api/products/${product.id}/ingredients`);
      const data = await response.json();
      setIngredients(data);
    } catch (error) {
      console.error('Fehler beim Laden der Zutaten:', error);
    }
  };

  const handleAddToCart = (product) => {
    addToCart(product);
    showToast(`${product.name} wurde hinzugefügt!`);
  };

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggle = (ingredient) => {
    const existing = modifications.find(m => m.ingredientId === ingredient.ingredientId);

    if (existing) {
      setModifications(modifications.filter(m => m.ingredientId !== ingredient.ingredientId));
    } else {
      setModifications([
        ...modifications,
        {
          ingredientId: ingredient.ingredientId,
          modificationType: ingredient.isDefault ? 'Removed' : 'Added'
        }
      ]);
    }
  };

  const isChecked = (ingredient) => {
    const mod = modifications.find(m => m.ingredientId === ingredient.ingredientId);
    if (mod) return mod.modificationType === 'Added';
    return ingredient.isDefault;
  };

  const confirmAddToCart = () => {
    addToCart({ ...selectedProduct, ingredientModifications: modifications });
    setShowModal(false);
  };

  return (
    <div className="container mt-4">
      <h1>Unsere Produkte</h1>
      <div className="row">
        {products.map((product) => (
          <div key={product.id} className="col-md-4">
            <div className="card mb-4 shadow-sm">
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  className="card-img-top"
                  alt={product.name}
                />
              )}
              <div className="card-body">
                <h5 className="card-title">{product.name}</h5>
                <p className="card-text">{product.description}</p>
                <p className="card-text fw-bold">{product.price.toFixed(2)} €</p>

                <button
                  className="btn btn-primary me-2"
                  onClick={() => handleAddToCart(product)}
                >
                  Auswählen
                </button>

                {product.categoryName !== "Getränke" && (
                  <button
                    className="btn btn-outline-secondary"
                    onClick={() => openIngredientModal(product)}
                  >
                    Zutaten bearbeiten
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showModal && selectedProduct && (
        <div className="modal show d-block" tabIndex="-1">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Zutaten für {selectedProduct.name} bearbeiten</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <ul className="list-unstyled">
                  {ingredients.map(ingredient => (
                    <li key={ingredient.ingredientId}>
                      <label>
                        <input
                          type="checkbox"
                          checked={isChecked(ingredient)}
                          onChange={() => handleToggle(ingredient)}
                        />
                        {" "}
                        {ingredient.name}
                        {ingredient.extraPrice ? ` (+${ingredient.extraPrice.toFixed(2)} €)` : ""}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Abbrechen</button>
                <button className="btn btn-success" onClick={confirmAddToCart}>
                  Mit Auswahl zum Warenkorb
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Toast Notification */}
      {toastMessage && (
      <div className="toast-container position-fixed top-0 end-0 p-3" style={{ zIndex: 9999 }}>
        <div className="toast show bg-success text-white">
          <div className="toast-body">
            {toastMessage}
          </div>
        </div>
      </div>
    )}
    </div>
  );
}
