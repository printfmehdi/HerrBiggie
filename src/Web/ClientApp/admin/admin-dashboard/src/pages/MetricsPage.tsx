import Layout from '../components/Layout';
import MetricsBar from '../components/MetricsBar';
import { useOrders } from '../hooks/useOrders';

const MetricsPage = () => {
  const { orders, isLoading, error, isSignalRConnected } = useOrders();

  return (
    <Layout>
        <div className="mb-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Metriken</h1>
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
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 p-4 rounded-md">
          Fehler beim Laden der Metriken
        </div>
      ) : (
        <MetricsBar 
          orientation="vertical" 
          orders={orders} 
          isSignalRConnected={isSignalRConnected} 
        />
      )}
    </Layout>
  );
};

export default MetricsPage;
