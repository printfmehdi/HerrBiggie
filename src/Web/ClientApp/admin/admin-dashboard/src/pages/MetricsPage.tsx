import Layout from '../components/Layout';
import MetricsBar from '../components/MetricsBar';
import { useOrders } from '../hooks/useOrders';

const MetricsPage = () => {
  const { orders, isLoading, error, isSignalRConnected } = useOrders();

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-text-gray dark:text-gray-300">
          Visualize order metrics in real-time
        </p>
      </div>
      {isLoading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100 p-4 rounded-md">
          Failed to load metrics
        </div>
      ) : (
        <MetricsBar orientation="vertical" orders={orders} isSignalRConnected={isSignalRConnected} />
      )}
    </Layout>
  );
};

export default MetricsPage;
