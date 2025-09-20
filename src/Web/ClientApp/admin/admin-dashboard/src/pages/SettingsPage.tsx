import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import newOrderSound from '../assets/sounds/newOrder.mp3';

import { getVouchers, createVoucher, deleteVoucher } from '../services/voucherService';
import { getProducts as getAdminProducts, updateProductAvailability } from '../services/productService';
import { Voucher, AdminProduct } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';
const SettingsPage = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [darkMode, setDarkMode] = useState(false);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(0);
  const [newExpiry, setNewExpiry] = useState('');
  const [newUsed, setNewUsed] = useState(false);
  const [voucherSearchTerm, setVoucherSearchTerm] = useState('');
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<'code' | 'discount' | 'expiry'>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [updatingProductIds, setUpdatingProductIds] = useState<number[]>([]);

  useEffect(() => {
    const savedSoundEnabled = localStorage.getItem('soundEnabled');
    const savedAutoRefresh = localStorage.getItem('autoRefresh');
    const savedRefreshInterval = localStorage.getItem('refreshInterval');
    const savedDarkMode = localStorage.getItem('darkMode');

    if (savedSoundEnabled !== null) setSoundEnabled(savedSoundEnabled === 'true');
    if (savedAutoRefresh !== null) setAutoRefresh(savedAutoRefresh === 'true');
    if (savedRefreshInterval !== null) setRefreshInterval(parseInt(savedRefreshInterval));
    if (savedDarkMode === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('soundEnabled', String(soundEnabled));
    localStorage.setItem('autoRefresh', String(autoRefresh));
    localStorage.setItem('refreshInterval', String(refreshInterval));
  }, [soundEnabled, autoRefresh, refreshInterval]);

  useEffect(() => {
    getVouchers()
      .then(setVouchers)
      .catch(() => setVouchers([]));
  }, []);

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

  const filteredVouchers = vouchers
    .filter(v => v.code.toLowerCase().includes(voucherSearchTerm.toLowerCase()))
    .sort((a, b) => {
      let valA: string | number | undefined;
      let valB: string | number | undefined;
      if (sortKey === 'code') {
        valA = a.code;
        valB = b.code;
      } else if (sortKey === 'discount') {
        valA = a.discountPercentage;
        valB = b.discountPercentage;
      } else {
        valA = a.expiryDate || '';
        valB = b.expiryDate || '';
      }
      if (valA === valB) return 0;
      if (sortDir === 'asc') {
        return valA! > valB! ? 1 : -1;
      }
      return valA! < valB! ? 1 : -1;
    });

  const filteredProducts = products
    .filter(p => {
      const term = productSearchTerm.trim().toLowerCase();
      if (!term) return true;

      return (
        p.name.toLowerCase().includes(term) ||
        p.categoryName.toLowerCase().includes(term)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('darkMode', String(newValue));

    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const playTestSound = () => {
    const audio = new Audio(newOrderSound);
    audio.play();
  };

  const handleAddVoucher = async () => {
    const id = await createVoucher({
      code: newCode,
      discountPercentage: newDiscount,
      expiryDate: newExpiry ? newExpiry : undefined,
      isUsed: newUsed,
    });
    setVouchers([
      ...vouchers,
      { id, code: newCode, discountPercentage: newDiscount, expiryDate: newExpiry || undefined, isUsed: newUsed },
    ]);
    setNewCode('');
    setNewDiscount(0);
    setNewExpiry('');
    setNewUsed(false);
  };

  const toggleSort = (key: 'code' | 'discount' | 'expiry') => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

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

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Einstellungen</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card mb-6">
  <h2 className="text-xl font-semibold mb-4">Darstellung & Verhalten</h2>

  {/* Ton-Benachrichtigungen */}
  <div className="mb-6">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-medium">Ton-Benachrichtigungen</h3>
        <p className="text-sm text-text-gray dark:text-gray-300">
          Spiele einen Ton ab, wenn neue Bestellungen eingehen.
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={soundEnabled}
          onChange={() => setSoundEnabled(!soundEnabled)}
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
      </label>
    </div>
    {soundEnabled && (
      <div className="mt-3">
        <button
          onClick={playTestSound}
          className="btn bg-gray-200 text-text-dark hover:bg-gray-300 dark:bg-neutral-700 dark:text-white dark:hover:bg-neutral-600 py-1 px-3 text-sm"
        >
          Testton abspielen
        </button>
      </div>
    )}
  </div>

  {/* Auto-Refresh */}
  <div className="mb-6">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-medium">Automatisches Aktualisieren</h3>
        <p className="text-sm text-text-gray dark:text-gray-300">
          Bestelldaten automatisch aktualisieren.
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={autoRefresh}
          onChange={() => setAutoRefresh(!autoRefresh)}
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
      </label>
    </div>
    {autoRefresh && (
      <div className="mt-3">
        <label className="block text-sm text-text-gray dark:text-gray-300 mb-1">
          Aktualisierungsintervall (Sekunden)
        </label>
        <div className="flex items-center">
          <input
            type="range"
            min="5"
            max="60"
            step="5"
            value={refreshInterval}
            onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          />
          <span className="ml-3 w-10 text-center">{refreshInterval}s</span>
        </div>
      </div>
    )}
  </div>

  {/* Dark Mode */}
  <div className="mb-0">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-medium">Dunkler Modus</h3>
        <p className="text-sm text-text-gray dark:text-gray-300">
          Zwischen hellem und dunklem Design umschalten.
        </p>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={darkMode}
          onChange={toggleDarkMode}
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
      </label>
    </div>
  </div>
</div>


        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Menü-Verfügbarkeit</h2>
          <p className="text-sm text-text-gray dark:text-gray-300">
            Steuere, welche Produkte im Kundenmenü bestellt werden können.
          </p>
          <div className="mt-4">
            <input
              type="text"
              value={productSearchTerm}
              onChange={(e) => setProductSearchTerm(e.target.value)}
              placeholder="Nach Produkt oder Kategorie suchen..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
            />
          </div>
          {productError && (
            <div className="mt-3 text-sm text-red-500 dark:text-red-300">
              {productError}
            </div>
          )}
          <div className="mt-4 space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {productsLoading ? (
              <p className="text-sm text-text-gray dark:text-gray-300">
                Produkte werden geladen...
              </p>
            ) : filteredProducts.length === 0 ? (
              <p className="text-sm text-text-gray dark:text-gray-300">
                Keine Produkte gefunden.
              </p>
            ) : (
              filteredProducts.map(product => {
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
              })
            )}
          </div>
        </div>


        <div className="card mb-6">
        <h2 className="text-xl font-semibold mb-4">Gutscheine</h2>

  {/* Gutschein erstellen */}
  <div className="card mb-4 p-4 space-y-4">
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
      <div>
        <label className="block text-sm mb-1">Code</label>
        <input
          type="text"
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          className="w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Rabatt %</label>
        <input
          type="number"
          value={newDiscount}
          onChange={(e) => setNewDiscount(parseFloat(e.target.value))}
          className="w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Ablaufdatum</label>
        <input
          type="date"
          value={newExpiry}
          onChange={(e) => setNewExpiry(e.target.value)}
          className="w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
        />
      </div>
      <div className="md:col-span-2 flex items-end justify-end">
        <button
          onClick={handleAddVoucher}
          className="btn bg-primary text-white px-6 py-2 rounded-md w-full md:w-auto"
        >
          Hinzufügen
        </button>
      </div>
    </div>
  </div>

  {/* Suchfeld */}
  <div className="mb-2">
    <input
      type="text"
      placeholder="Suchen..."
      value={voucherSearchTerm}
      onChange={(e) => setVoucherSearchTerm(e.target.value)}
      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
    />
  </div>

  {/* Tabelle */}
  <div className="overflow-x-auto max-h-[400px] overflow-y-auto rounded-md border border-gray-700">
    <table className="w-full text-sm">
      <thead className="sticky top-0 z-10 bg-white dark:bg-neutral-900">
        <tr className="border-b border-gray-700 text-left">
          <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('code')}>
            Code {sortKey === 'code' && (sortDir === 'asc' ? '▲' : '▼')}
          </th>
          <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('discount')}>
            Rabatt {sortKey === 'discount' && (sortDir === 'asc' ? '▲' : '▼')}
          </th>
          <th className="px-3 py-2 cursor-pointer" onClick={() => toggleSort('expiry')}>
            Ablauf {sortKey === 'expiry' && (sortDir === 'asc' ? '▲' : '▼')}
          </th>
          <th className="px-3 py-2">Status</th>
          <th className="px-3 py-2 text-right">Aktionen</th>
        </tr>
      </thead>
      <tbody>
        {filteredVouchers.map((v) => {
          const isExpired = v.expiryDate ? new Date(v.expiryDate) < new Date() : false;
          const isSoonExpiring = v.expiryDate
            ? new Date(v.expiryDate).getTime() - Date.now() < 7 * 24 * 60 * 60 * 1000
            : false;
          const status = isExpired
            ? 'Abgelaufen'
            : v.isUsed
            ? 'Eingelöst'
            : 'Aktiv';

          const badgeClass =
            status === 'Abgelaufen'
              ? 'bg-red-500 text-white'
              : status === 'Eingelöst'
              ? 'bg-gray-500 text-white'
              : 'bg-green-500 text-white';

          return (
            <tr key={v.id} className="border-t border-gray-700 hover:bg-neutral-800 transition">
              <td className="px-3 py-2 font-mono">{v.code}</td>
              <td className="px-3 py-2">{v.discountPercentage}%</td>
              <td className="px-3 py-2">
                {v.expiryDate ? new Date(v.expiryDate).toLocaleDateString() : '–'}
                {isSoonExpiring && !isExpired && (
                  <span className="ml-2 text-yellow-400 text-xs" title="Läuft bald ab">
                    ⚠
                  </span>
                )}
              </td>
              <td className="px-3 py-2">
                <span className={`px-2 py-1 text-xs rounded ${badgeClass}`}>{status}</span>
              </td>
              <td className="px-3 py-2 text-right">
                <button
                  onClick={() => setDeleteId(v.id)}
                  className="text-red-600 hover:text-red-400"
                  title="Löschen"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M9 3a1 1 0 0 0-1 1v1H4a1 1 0 1 0 0 2h1v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7h1a1 1 0 1 0 0-2h-4V4a1 1 0 0 0-1-1H9Zm1 4a1 1 0 1 1 2 0v10a1 1 0 1 1-2 0V7Zm5-1a1 1 0 0 0-2 0v10a1 1 0 1 0 2 0V6Z" />
                  </svg>
                </button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
</div>


        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Über</h2>
          <div className="mb-4">
            <h3 className="font-medium">HerrBiggie Admin Dashboard</h3>
            <p className="text-sm text-text-gray dark:text-gray-300">Version 1.0.0</p>
          </div>
          <p className="text-sm text-text-gray dark:text-gray-300">
            Dieses Admin-Panel ermöglicht es dem Küchenteam, Bestellungen in Echtzeit zu überwachen und zu verwalten.
            Bei Fragen oder Problemen bitte den Systemadministrator kontaktieren.
          </p>
        </div>
      </div>
      <ConfirmDialog
        open={deleteId !== null}
        title="Gutschein löschen"
        message="Soll dieser Gutschein entfernt werden?"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId !== null) {
            await deleteVoucher(deleteId);
            setVouchers(vouchers.filter(x => x.id !== deleteId));
            setDeleteId(null);
          }
        }}
        confirmLabel="Löschen"
      />
    </Layout>
  );
};

export default SettingsPage;
