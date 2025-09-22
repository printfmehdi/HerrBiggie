import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useOrders } from '../hooks/useOrders';
import { Order, OrderStatus } from '../types';
import { formatTimeSince, formatCurrency } from '../utils/formatters';
import {
  getPaymentMethodLabel,
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
} from '../utils/payment';

const DashboardPage = () => {
  const [aktiveBestellungen, setAktiveBestellungen] = useState(0);
  const [timerLaeuft, setTimerLaeuft] = useState(false);
  const [timerWert, setTimerWert] = useState(900); // 15 Minuten in Sekunden

  const {
    orders,
    isLoading,
    error,
    updateOrderStatus,
    isSignalRConnected
  } = useOrders();

  useEffect(() => {
    const aktiv = orders.filter(order => order.status !== 'PickedUp');
    setAktiveBestellungen(aktiv.length);
  }, [orders]);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timerLaeuft && timerWert > 0) {
      interval = setInterval(() => {
        setTimerWert(prev => prev - 1);
      }, 1000);
    } else if (timerWert === 0) {
      setTimerLaeuft(false);
    }

    return () => clearInterval(interval);
  }, [timerLaeuft, timerWert]);

  const formatTime = (sekunden: number) => {
    const min = Math.floor(sekunden / 60);
    const sek = sekunden % 60;
    return `${min.toString().padStart(2, '0')}:${sek.toString().padStart(2, '0')}`;
  };

  const startTimer = () => setTimerLaeuft(true);
  const resetTimer = () => {
    setTimerLaeuft(false);
    setTimerWert(900);
  };

  const getOrdersByStatus = (status: OrderStatus) => {
    return orders.filter(order => order.status === status);
  };

  const renderOrderCard = (order: Order) => {
    const paymentStatusLabel = getPaymentStatusLabel(order.payment.status);
    const paymentStatusClass = getPaymentStatusBadgeClass(order.payment.status);
    const paymentMethodLabel = getPaymentMethodLabel(order.payment.method);
    const paymentNeedsAttention = ['Failed', 'RequiresAction'].includes(order.payment.status);

    return (
      <div key={order.id} className="card bg-bg-beige dark:bg-neutral-700 cursor-pointer hover:shadow-lg transition-shadow">
        <Link to={`/admin/orders/${order.id}`} className="block">
          <div className="flex justify-between items-start">
            <h3 className="text-lg font-semibold">Bestellung #{order.id}</h3>
            <span className="text-sm text-text-gray dark:text-gray-300">{formatTimeSince(order.createdAt)}</span>
          </div>
          <p className="mt-1 text-sm text-text-gray dark:text-gray-300">
            {order.items.reduce((sum, item) => sum + item.quantity, 0)} Artikel · {formatCurrency(order.totalPrice)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`badge ${paymentStatusClass}`}>
              Zahlung: {paymentStatusLabel}
            </span>
            <span className="badge badge-used">{paymentMethodLabel}</span>
          </div>
          {/* {(order.items.some(item => item.modifications?.length) ||
            order.items.some(item => item.isVeggie || item.portionSize !== 'Normal')) && (
            <div className="mt-2 flex flex-wrap gap-1">
              {order.items.flatMap(item => {
                const extras = [] as JSX.Element[];
                if (item.isVeggie) {
                  extras.push(
                    <span key={`veggie-${item.id}`} className="badge badge-added">
                      vegan
                    </span>
                  );
                }
                const portionSizeLabels: Record<number, string> = {
                  1: '🥄 Klein',
                  2: '🍽️ Groß',
                };
                const label = portionSizeLabels[Number(item.portionSize)];
                if (label) {
                  extras.push(
                    <span key={`size-${item.id}`} className="badge badge-used">
                      {label}
                    </span>
                  );
                }
                const mods = item.modifications?.map(mod => (
                  <span
                    key={mod.id}
                    className={`badge ${mod.type === 'added' ? 'badge-added' : 'badge-removed'}`}
                  >
                    {mod.type === 'added' ? '+' : '–'} {mod.name}
                  </span>
                )) || [];
                return [...extras, ...mods];
              })}
            </div>
          )} */}
        </Link>
      {paymentNeedsAttention && (
        <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
          Zahlung benötigt Aufmerksamkeit
        </p>
      )}

      <div className="mt-3 flex justify-end">
        {order.status === 'Pending' && (
          <button
            onClick={() => updateOrderStatus(order.id, 'Preparing')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Vorbereitung starten
          </button>
        )}
        {order.status === 'Preparing' && (
          <button
            onClick={() => updateOrderStatus(order.id, 'Ready')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Als bereit markieren
          </button>
        )}
        {order.status === 'Ready' && (
          <button
            onClick={() => updateOrderStatus(order.id, 'PickedUp')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Als abgeholt markieren
          </button>
        )}
        </div>
    </div>
    );
  };

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <div className="flex items-center space-x-3">
            {isSignalRConnected ? (
              <span className="text-green-500 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                Live
              </span>
            ) : (
              <span className="text-yellow-500 flex items-center">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-1"></span>
                Polling
              </span>
            )}
            <div className="bg-primary text-white px-3 py-1 rounded-full text-sm font-medium">
              {aktiveBestellungen} aktive Bestellungen
            </div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-gray dark:text-gray-300">Bestellungen werden geladen...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 p-4 rounded-md">
          <h2 className="text-lg font-semibold">Fehler</h2>
          <p>{error instanceof Error ? error.message : 'Bestellungen konnten nicht geladen werden'}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Offen */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></span>
              Offen
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Pending').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Pending').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Pending').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">Keine offenen Bestellungen</p>
              )}
            </div>
          </div>

          {/* In Vorbereitung */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
              In Vorbereitung
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Preparing').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Preparing').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Preparing').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">Keine Bestellungen in Vorbereitung</p>
              )}
            </div>
          </div>

          {/* Bereit zur Abholung */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              Bereit
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Ready').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Ready').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Ready').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">Keine abholbereiten Bestellungen</p>
              )}
            </div>
          </div>

          {/* Abgeholt */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-gray-400 rounded-full mr-2"></span>
              Abgeholt
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('PickedUp').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('PickedUp').map(order => renderOrderCard(order))}
              {getOrdersByStatus('PickedUp').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">Keine abgeholten Bestellungen</p>
              )}
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default DashboardPage;
