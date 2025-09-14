import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { useOrder } from '../hooks/useOrders';
import { OrderStatus } from '../types';
import { formatDate, formatCurrency } from '../utils/formatters';

const OrderDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const orderId = parseInt(id || '0');
  
  const { order, isLoading, error, updateStatus } = useOrder(orderId);

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    try {
      await updateStatus(newStatus);
      if (newStatus === 'PickedUp') {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      console.error('Status konnte nicht aktualisiert werden', err);
    }
  };

  const portionSizeLabels: Record<number, string> = {
        1: '🥄 Klein',
        2: '🍽️ Groß',
      };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-gray dark:text-gray-300">Bestelldetails werden geladen...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !order) {
    return (
      <Layout>
        <div className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 p-4 rounded-md">
          <h2 className="text-lg font-semibold">Fehler</h2>
          <p>{error instanceof Error ? error.message : 'Bestellung nicht gefunden'}</p>
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="mt-4 btn btn-primary"
          >
            Zurück zum Dashboard
          </button>
        </div>
      </Layout>
    );
  }

  const categoryOrder = ['Fladenbrot', 'Dürüm', 'Box', 'Pommes & Co', 'Salate', 'Getränke'];
  const groupedItems = categoryOrder
    .map(category => ({
      category,
      items: order.items.filter(item => item.category === category)
    }))
    .filter(group => group.items.length > 0);

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Bestellung #{order.id}</h1>
            <p className="text-text-gray dark:text-gray-300">
              Erstellt: {formatDate(order.createdAt)}
            </p>
          </div>
          <div className={`
            px-3 py-1 rounded-full text-sm font-medium
            ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' : ''}
            ${order.status === 'Preparing' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100' : ''}
            ${order.status === 'Ready' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' : ''}
            ${order.status === 'PickedUp' ? 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-100' : ''}
          `}>
            {order.status}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bestellpositionen */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Bestellartikel</h2>
            <div className="space-y-6">
              {groupedItems.map(group => (
                <div key={group.category}>
                  <h3 className="font-semibold mb-2">
                    {group.category} ({group.items.reduce((sum, i) => sum + i.quantity, 0)})
                  </h3>
                  <div className="space-y-4">
                    {group.items.map(item => (
                      <div key={item.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0 last:pb-0">
                        <div className="flex justify-between">
                          <div>
                            <h4 className="font-medium">{item.name}</h4>
                            <p className="text-sm text-text-gray dark:text-gray-300">
                              Menge: {item.quantity} × {formatCurrency(item.price)}
                            </p>
                            {(item.isVeggie || item.portionSize !== 'Normal' || (item.modifications && item.modifications.length > 0)) && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {item.isVeggie && (
                                  <span className="badge badge-added">vegan</span>
                                )}
                               {[1, 2].includes(Number(item.portionSize)) && (
                              <span className="badge badge-used">
                                {portionSizeLabels[Number(item.portionSize)]}
                              </span>
                              )}
                                {item.modifications?.map(mod => (
                                  <span
                                    key={mod.id}
                                    className={`badge ${mod.type === 'added' ? 'badge-added' : 'badge-removed'}`}
                                  >
                                    {mod.type === 'added' ? '+' : '–'} {mod.name}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {order.customerNote && (
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-md">
                <h3 className="font-semibold mb-1">Kundennotiz</h3>
                <p className="text-sm text-text-gray dark:text-gray-300">{order.customerNote}</p>
              </div>
            )}
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between">
              <p className="font-semibold">Gesamt</p>
              <p className="font-semibold">{formatCurrency(order.totalPrice)}</p>
            </div>
          </div>
        </div>

        {/* Aktionen */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Aktionen</h2>
            <div className="space-y-3">
              {order.status === 'Pending' && (
                <button 
                  onClick={() => handleStatusUpdate('Preparing')}
                  className="w-full btn btn-primary"
                >
                  Zubereitung starten
                </button>
              )}
              {order.status === 'Preparing' && (
                <button 
                  onClick={() => handleStatusUpdate('Ready')}
                  className="w-full btn btn-primary"
                >
                  Als bereit markieren
                </button>
              )}
              {order.status === 'Ready' && (
                <button 
                  onClick={() => handleStatusUpdate('PickedUp')}
                  className="w-full btn btn-primary"
                >
                  Als abgeholt markieren
                </button>
              )}
              <button 
                onClick={() => navigate('/admin/dashboard')}
                className="w-full btn bg-gray-200 text-text-dark hover:bg-gray-300 dark:bg-neutral-700 dark:text-white dark:hover:bg-neutral-600"
              >
                Zurück zum Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OrderDetailPage;
