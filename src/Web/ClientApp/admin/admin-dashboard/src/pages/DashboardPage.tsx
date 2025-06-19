import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { useOrders } from '../hooks/useOrders';
import { Order, OrderStatus } from '../types';
import { formatTimeSince, formatCurrency } from '../utils/formatters';

const DashboardPage = () => {
  const [activeOrderCount, setActiveOrderCount] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerValue, setTimerValue] = useState(900); // 15 minutes in seconds
  
  // Get orders data using custom hook
  const {
    orders,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    updateOrderStatus,
    isSignalRConnected
  } = useOrders();

  // Update active order count when orders change
  useEffect(() => {
    const activeOrders = orders.filter(order => order.status !== 'PickedUp');
    setActiveOrderCount(activeOrders.length);
  }, [orders]);

  // Timer functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (timerRunning && timerValue > 0) {
      interval = setInterval(() => {
        setTimerValue(prev => prev - 1);
      }, 1000);
    } else if (timerValue === 0) {
      setTimerRunning(false);
    }
    
    return () => clearInterval(interval);
  }, [timerRunning, timerValue]);

  // Format timer value
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle timer controls
  const startTimer = () => setTimerRunning(true);
  const resetTimer = () => {
    setTimerRunning(false);
    setTimerValue(900); // Reset to 15 minutes
  };

  // Filter orders by status
  const getOrdersByStatus = (status: OrderStatus) => {
    return orders.filter(order => order.status === status);
  };

  // Render order card
  const renderOrderCard = (order: Order) => (
    <div key={order.id} className="card bg-bg-beige dark:bg-neutral-700 cursor-pointer hover:shadow-lg transition-shadow">
      <Link to={`/admin/orders/${order.id}`} className="block">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold">Order #{order.id}</h3>
          <span className="text-sm text-text-gray dark:text-gray-300">{formatTimeSince(order.createdAt)}</span>
        </div>
        <p className="text-sm text-text-gray dark:text-gray-300 mt-1">
          {order.items.length} items · {formatCurrency(order.totalPrice)}
        </p>
        {order.items.some(item => item.modifications) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {order.items.flatMap(item => 
              item.modifications?.map(mod => (
                <span 
                  key={mod.id} 
                  className={`badge ${mod.type === 'added' ? 'badge-added' : 'badge-removed'}`}
                >
                  {mod.type === 'added' ? '+' : '–'} {mod.name}
                </span>
              )) || []
            )}
          </div>
        )}
      </Link>
      <div className="mt-3 flex justify-end">
        {order.status === 'Pending' && (
          <button 
            onClick={() => updateOrderStatus(order.id, 'Preparing')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Start Preparing
          </button>
        )}
        {order.status === 'Preparing' && (
          <button 
            onClick={() => updateOrderStatus(order.id, 'Ready')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Mark Ready
          </button>
        )}
        {order.status === 'Ready' && (
          <button 
            onClick={() => updateOrderStatus(order.id, 'PickedUp')}
            className="btn btn-primary py-1 px-3 text-sm"
          >
            Mark PickedUp
          </button>
        )}
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Kitchen Dashboard</h1>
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
              {activeOrderCount} Active Orders
            </div>
          </div>
        </div>
        <p className="text-text-gray dark:text-gray-300">Manage and track customer orders in real-time</p>
      </div>

      {/* Kitchen Timer */}
      {/* <div className="mb-6 p-4 bg-white dark:bg-neutral-800 rounded-xl shadow-md">
        <div className="text-center">
          <h2 className="text-lg font-semibold mb-2">Kitchen Timer</h2>
          <div className="text-3xl font-bold text-primary">{formatTime(Math.floor(timerValue / 60))}:{formatTime(timerValue % 60)}</div>
          <div className="mt-2 flex justify-center space-x-2">
            <button 
              onClick={timerRunning ? () => setTimerRunning(false) : startTimer}
              className="btn btn-primary py-1 px-3"
            >
              {timerRunning ? 'Pause' : 'Start'}
            </button>
            <button 
              onClick={resetTimer}
              className="btn bg-gray-200 text-text-dark hover:bg-gray-300 py-1 px-3"
            >
              Reset
            </button>
          </div>
        </div>
      </div> */}

      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-text-gray dark:text-gray-300">Loading orders...</p>
          </div>
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 p-4 rounded-md">
          <h2 className="text-lg font-semibold">Error</h2>
          <p>{error instanceof Error ? error.message : 'Failed to load orders'}</p>
        </div>
      ) : (
        /* Order Board (Kanban) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Pending Column */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-yellow-400 rounded-full mr-2"></span>
              Pending
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Pending').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Pending').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Pending').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">No pending orders</p>
              )}
            </div>
          </div>

          {/* Preparing Column */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
              Preparing
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Preparing').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Preparing').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Preparing').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">No orders in preparation</p>
              )}
            </div>
          </div>

          {/* Ready Column */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-green-500 rounded-full mr-2"></span>
              Ready
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('Ready').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('Ready').map(order => renderOrderCard(order))}
              {getOrdersByStatus('Ready').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">No orders ready for pickup</p>
              )}
            </div>
          </div>

          {/* PickedUp Column */}
          <div className="bg-white dark:bg-neutral-800 rounded-xl shadow-md p-4">
            <h2 className="text-lg font-semibold mb-3 flex items-center">
              <span className="w-3 h-3 bg-gray-400 rounded-full mr-2"></span>
              PickedUp
              <span className="ml-2 text-sm bg-gray-200 dark:bg-gray-700 px-2 py-0.5 rounded-full">
                {getOrdersByStatus('PickedUp').length}
              </span>
            </h2>
            <div className="space-y-3">
              {getOrdersByStatus('PickedUp').slice(0, 5).map(order => renderOrderCard(order))}
              {getOrdersByStatus('PickedUp').length === 0 && (
                <p className="text-text-gray dark:text-gray-400 text-center py-4">No PickedUp orders</p>
              )}
              {getOrdersByStatus('PickedUp').length > 5 && (
                <p className="text-center text-sm text-text-gray dark:text-gray-400">
                  + {getOrdersByStatus('PickedUp').length - 5} more PickedUp orders
                </p>
              )}
            </div>
          </div>
        </div>
        {hasNextPage && (
          <div className="flex justify-center mt-4">
            <button
              onClick={() => fetchNextPage()}
              className="btn btn-primary px-4 py-2"
            >
              Load More
            </button>
          </div>
        )}
      )}
    </Layout>
  );
};

export default DashboardPage;

