import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import newOrderSound from '../assets/sounds/newOrder.mp3';

import { getVouchers, createVoucher, deleteVoucher } from '../services/voucherService';
import { Voucher } from '../types';
import ConfirmDialog from '../components/ConfirmDialog';
const SettingsPage = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [darkMode, setDarkMode] = useState(false);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [newCode, setNewCode] = useState('');
  const [newDiscount, setNewDiscount] = useState(0);
  const [newExpiry, setNewExpiry] = useState('');
  const [newUsed, setNewUsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<'code' | 'discount' | 'expiry'>('code');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [deleteId, setDeleteId] = useState<number | null>(null);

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

  const filteredVouchers = vouchers
    .filter(v => v.code.toLowerCase().includes(searchTerm.toLowerCase()))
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

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Einstellungen</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Benachrichtigungen</h2>

          {/* Sound */}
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
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Anzeige</h2>

          {/* Dark Mode */}
          <div className="mb-6">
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
          <h2 className="text-xl font-semibold mb-4">Gutscheine</h2>
          <div className="space-y-4">
            <div className="card">
              <h3 className="text-lg font-semibold mb-3">Neuen Gutschein hinzufügen</h3>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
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
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newUsed}
                    onChange={() => setNewUsed(!newUsed)}
                  />
                  <span className="text-sm">Used</span>
                </div>
                <div className="flex items-end">
                  <button onClick={handleAddVoucher} className="btn bg-primary text-white w-full">
                    Hinzufügen
                  </button>
                </div>
              </div>
            </div>

            <div>
              <input
                type="text"
                placeholder="Suchen..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-2 py-1 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-neutral-800"
              />
            </div>

            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="text-left cursor-pointer" onClick={() => toggleSort('code')}>
                    Code {sortKey === 'code' && (sortDir === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="cursor-pointer" onClick={() => toggleSort('discount')}>
                    % {sortKey === 'discount' && (sortDir === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="cursor-pointer" onClick={() => toggleSort('expiry')}>
                    Ablauf {sortKey === 'expiry' && (sortDir === 'asc' ? '▲' : '▼')}
                  </th>
                  <th className="w-4"></th>
                </tr>
              </thead>
              <tbody>
                {filteredVouchers.map(v => {
                  const isExpired = v.expiryDate ? new Date(v.expiryDate) < new Date() : false;
                  return (
                    <tr
                      key={v.id}
                      className={`border-t ${isExpired ? 'text-red-500 dark:text-red-400 opacity-70' : ''}`}
                      title={isExpired ? 'Abgelaufen' : undefined}
                    >
                      <td className="flex items-center space-x-2">
                        <span>{v.code}</span>
                        {v.isUsed && <span className="badge badge-used">Eingelöst</span>}
                      </td>
                      <td>{v.discountPercentage}</td>
                      <td>{v.expiryDate ? new Date(v.expiryDate).toLocaleDateString() : ''}</td>
                      <td className="text-right">
                        <button
                          onClick={() => setDeleteId(v.id)}
                          className="text-red-600 hover:text-red-800"
                          title="Löschen"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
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
