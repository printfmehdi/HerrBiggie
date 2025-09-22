import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { AdminProduct } from '../types';
import { getProducts as getAdminProducts, updateProductAvailability } from '../services/productService';

const sortProductsByName = (items: AdminProduct[]) =>
  [...items].sort((a, b) => a.name.localeCompare(b.name));

const filterProducts = (items: AdminProduct[], term: string) => {
  const normalizedTerm = term.trim().toLowerCase();

  if (!normalizedTerm) {
    return sortProductsByName(items);
  }

  return sortProductsByName(
    items.filter(product =>
      product.name.toLowerCase().includes(normalizedTerm) ||
      product.categoryName.toLowerCase().includes(normalizedTerm)
    )
  );
};

const MenuAvailabilityPage = () => {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [updatingProductIds, setUpdatingProductIds] = useState<number[]>([]);
  const [availableSearchTerm, setAvailableSearchTerm] = useState('');
  const [unavailableSearchTerm, setUnavailableSearchTerm] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        const loadedProducts = await getAdminProducts();
        setProducts(loadedProducts);
        setProductError(null);
      } catch {
        setProductError('Produkte konnten nicht geladen werden.');
        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const availableProducts = useMemo(
    () => filterProducts(products.filter(product => product.isAvailable), availableSearchTerm),
    [products, availableSearchTerm]
  );

  const unavailableProducts = useMemo(
    () => filterProducts(products.filter(product => !product.isAvailable), unavailableSearchTerm),
    [products, unavailableSearchTerm]
  );

  const handleToggleAvailability = async (productId: number, nextValue: boolean) => {
    setUpdatingProductIds(prev => (prev.includes(productId) ? prev : [...prev, productId]));

    try {
      await updateProductAvailability(productId, nextValue);
      setProducts(prev =>
        prev.map(product =>
          product.id === productId ? { ...product, isAvailable: nextValue } : product
        )
      );
      setProductError(null);
    } catch {
      setProductError('Verfügbarkeit konnte nicht aktualisiert werden.');
    } finally {
      setUpdatingProductIds(prev => prev.filter(id => id !== productId));
    }
  };

  const renderProductList = (items: AdminProduct[], emptyMessage: string) => {
    if (productsLoading) {
      return (
        <p className="text-sm text-text-gray dark:text-gray-300">
          Produkte werden geladen...
        </p>
      );
    }

    if (items.length === 0) {
      return (
        <p className="text-sm text-text-gray dark:text-gray-300">
          {emptyMessage}
        </p>
      );
    }

    return items.map(product => {
      const isUpdating = updatingProductIds.includes(product.id);

      return (
        <div
          key={product.id}
          className="flex items-center justify-between gap-4 border border-gray-200 dark:border-neutral-700 rounded-lg px-3 py-3 bg-white dark:bg-neutral-800"
        >
          <div className="min-w-0">
            <p className="font-medium truncate">{product.name}</p>
            <p className="text-xs text-text-gray dark:text-gray-400">
              {product.categoryName}
            </p>
            {!product.isAvailable && (
              <span className="mt-1 inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-200">
                Momentan nicht verfügbar
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-text-gray dark:text-gray-400 hidden sm:block">
              {product.isAvailable ? 'Verfügbar' : 'Offline'}
            </span>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={product.isAvailable}
                onChange={(e) => handleToggleAvailability(product.id, e.target.checked)}
                disabled={isUpdating}
              />
              <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 rounded-full peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 peer-disabled:opacity-50 peer-disabled:cursor-not-allowed peer-checked:bg-primary transition"></div>
              <div className="absolute top-[3px] left-[3px] w-5 h-5 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
        </div>
      );
    });
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Menü-Verfügbarkeit</h1>
        <p className="text-sm text-text-gray dark:text-gray-300 mt-1">
          Steuere, welche Produkte im Kundenmenü bestellt werden können.
        </p>
      </div>

      {productError && (
        <div className="mb-4 text-sm text-red-500 dark:text-red-300">
          {productError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Verfügbar</h2>
            {!productsLoading && (
              <span className="text-sm text-text-gray dark:text-gray-300">
                {availableProducts.length} Produkte
              </span>
            )}
          </div>
          <div>
            <label htmlFor="available-search" className="sr-only">
              Verfügbare Produkte durchsuchen
            </label>
            <input
              id="available-search"
              type="text"
              value={availableSearchTerm}
              onChange={(e) => setAvailableSearchTerm(e.target.value)}
              placeholder="Verfügbare Produkte durchsuchen..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
            />
          </div>
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {renderProductList(availableProducts, 'Keine verfügbaren Produkte gefunden.')}
          </div>
        </section>

        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Nicht verfügbar</h2>
            {!productsLoading && (
              <span className="text-sm text-text-gray dark:text-gray-300">
                {unavailableProducts.length} Produkte
              </span>
            )}
          </div>
          <div>
            <label htmlFor="unavailable-search" className="sr-only">
              Nicht verfügbare Produkte durchsuchen
            </label>
            <input
              id="unavailable-search"
              type="text"
              value={unavailableSearchTerm}
              onChange={(e) => setUnavailableSearchTerm(e.target.value)}
              placeholder="Nicht verfügbare Produkte durchsuchen..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
            />
          </div>
          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {renderProductList(unavailableProducts, 'Keine inaktiven Produkte gefunden.')}
          </div>
        </section>
      </div>
    </Layout>
  );
};

export default MenuAvailabilityPage;
