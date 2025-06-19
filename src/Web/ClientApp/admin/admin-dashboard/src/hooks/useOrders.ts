import { useInfiniteQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Order, OrderStatus } from '../types';
import { 
  mockGetOrders, 
  mockUpdateOrderStatus,
  getOrders,
  updateOrderStatus
} from '../services/orderService';
import { 
  initializeSignalR, 
  onOrderCreated, 
  onOrderUpdated, 
  isSignalRConnected 
} from '../services/signalRService';

// Use mock implementations for development
const USE_MOCK = false;

/**
 * Custom hook for managing orders data
 * @param status - Optional status filter
 * @returns Object with orders data and functions
 */
export const useOrders = (status?: OrderStatus, pageSize = 20) => {
  const queryClient = useQueryClient();
  const [isSignalREnabled, setIsSignalREnabled] = useState(false);
  
  // Initialize SignalR
  useEffect(() => {
    const initSignalR = async () => {
      try {
        await initializeSignalR();
        setIsSignalREnabled(true);
      } catch (err) {
        console.error('Failed to initialize SignalR', err);
        setIsSignalREnabled(false);
      }
    };
    
    initSignalR();
  }, []);
  
  // Set up SignalR event handlers
  useEffect(() => {
    // Handler for new orders
    const handleOrderCreated = (order: Order) => {
      // Play sound if enabled
      if (localStorage.getItem('soundEnabled') === 'true') {
        const audio = new Audio('/src/assets/sounds/new-order.mp3');
        audio.play().catch(err => console.error('Failed to play sound', err));
      }

      // Invalidate cached queries so new data is fetched
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', order.id] });
    };

    // Handler for updated orders
    const handleOrderUpdated = (order: Order) => {
      // Invalidate cached queries so updated data is fetched
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', order.id] });
    };
    
    // Register handlers
    const unsubscribeCreated = onOrderCreated(handleOrderCreated);
    const unsubscribeUpdated = onOrderUpdated(handleOrderUpdated);
    
    // Cleanup
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
    };
  }, [queryClient, status]);
  
  // Fetch orders with pagination
  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ['orders', status],
    queryFn: ({ pageParam = 1 }) =>
      USE_MOCK
        ? mockGetOrders(status, pageParam, pageSize)
        : getOrders(status, pageParam, pageSize),
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((acc, p) => acc + p.orders.length, 0);
      return loaded < lastPage.totalCount ? allPages.length + 1 : undefined;
    },
    refetchInterval:
      !isSignalREnabled && localStorage.getItem('autoRefresh') === 'true'
        ? parseInt(localStorage.getItem('refreshInterval') || '30') * 1000
        : false,
  });
  
  // Mutation for updating order status
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: OrderStatus }) => 
      USE_MOCK ? mockUpdateOrderStatus(id, status) : updateOrderStatus(id, status),
    onSuccess: (_, variables) => {
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', variables.id] });
    },
  });
  
  const allOrders = data?.pages.flatMap(p => p.orders) || [];
  const totalCount = data?.pages[0]?.totalCount ?? 0;

  return {
    orders: allOrders,
    totalCount,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    updateOrderStatus: (id: number, status: OrderStatus) =>
      updateStatusMutation.mutate({ id, status }),
    isUpdating: updateStatusMutation.isPending,
    isSignalRConnected: isSignalREnabled && isSignalRConnected(),
  };
};

/**
 * Custom hook for fetching a single order
 * @param id - Order ID
 * @returns Object with order data and functions
 */
export const useOrder = (id: number) => {
  const queryClient = useQueryClient();
  
  // Fetch order
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['order', id],
    queryFn: () => USE_MOCK 
      ? mockGetOrders().then(res => res.orders.find(o => o.id === id) || mockGetOrders().then(res => res.orders[0]))
      : getOrders().then(res => res.orders.find(o => o.id === id)),
  });
  
  // Mutation for updating order status
  const updateStatusMutation = useMutation({
    mutationFn: (status: OrderStatus) => 
      USE_MOCK ? mockUpdateOrderStatus(id, status) : updateOrderStatus(id, status),
    onSuccess: () => {
      // Invalidate queries to refetch data
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', id] });
    },
  });
  
  return {
    order: data,
    isLoading,
    error,
    refetch,
    updateStatus: (status: OrderStatus) => updateStatusMutation.mutate(status),
    isUpdating: updateStatusMutation.isPending,
  };
};

