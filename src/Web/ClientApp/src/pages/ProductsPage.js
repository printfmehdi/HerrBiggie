import React, { useEffect, useState } from 'react';
import { ProductsClient } from '../web-api-client.ts';
import { addToCart } from '../services/cartService';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let client = new ProductsClient();
        const data = await client.getProducts();
        setProducts(data);
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    };

    fetchProducts();
  }, []);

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
                  className="btn btn-primary"
                  onClick={() => addToCart(product)}
                >
                  Zum Warenkorb hinzufügen
              </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
