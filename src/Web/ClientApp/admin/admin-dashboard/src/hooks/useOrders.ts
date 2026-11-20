import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Order, OrderStatus } from '../types';
import {
  mockGetOrders,
  mockUpdateOrderStatus,
  getOrders,
  getOrderById,
  mockGetOrderById,
  updateOrderStatus
} from '../services/orderService';
import { 
  initializeSignalR, 
  onOrderCreated, 
  onOrderUpdated,
  onOrderPaymentUpdated,
  onOrderPaid,
  isSignalRConnected 
} from '../services/signalRService';

// Use mock implementations for development
const USE_MOCK = false;

/**
 * Custom hook for managing orders data
 * @param status - Optional status filter
 * @returns Object with orders data and functions
 */
export const useOrders = (status?: OrderStatus) => {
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
        const audio = new Audio('/src/assets/sounds/newOrder.mp3');
        audio.play().catch(err => console.error('Failed to play sound', err));
      }
      
      // Update cache
      queryClient.setQueryData(['orders', status], (oldData: any) => {
        if (!oldData) return oldData;
        
        // If status filter is set and order doesn't match, don't add it
        if (status && order.status !== status) {
          return oldData;
        }

        const alreadyExists = oldData.orders.some((o: Order) => o.id === order.id);
        if (alreadyExists) {
          return oldData; // nichts tun
        }
        
        return {
          ...oldData,
          orders: [order, ...oldData.orders],
          totalCount: oldData.totalCount + 1
        };
      });
    };
    
    // Handler for updated orders
    const handleOrderUpdated = (order: Order) => {
      // Update cache
      queryClient.setQueryData(['orders', status], (oldData: any) => {
        if (!oldData) return oldData;
        
        // If status filter is set and order doesn't match, remove it
        if (status && order.status !== status) {
          return {
            ...oldData,
            orders: oldData.orders.filter((o: Order) => o.id !== order.id),
            totalCount: oldData.totalCount - 1
          };
        }
        
        // Otherwise update it
        return {
          ...oldData,
          orders: oldData.orders.map((o: Order) => o.id === order.id ? order : o)
        };
      });
      
      // Also update individual order cache if it exists
      queryClient.setQueryData(['order', order.id], order);
    };
    
    // Register handlers
    const unsubscribeCreated = onOrderCreated(handleOrderCreated);
    const unsubscribeUpdated = onOrderUpdated(handleOrderUpdated);
    const unsubscribePaymentUpdated = onOrderPaymentUpdated(handleOrderUpdated);
    const unsubscribePaid = onOrderPaid(handleOrderUpdated);
    
    // Cleanup
    return () => {
      unsubscribeCreated();
      unsubscribeUpdated();
      unsubscribePaymentUpdated();
      unsubscribePaid();
    };
  }, [queryClient, status]);
  
  // Fetch orders
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['orders', status],
    queryFn: () => USE_MOCK ? mockGetOrders(status) : getOrders(status),
    refetchInterval: (!isSignalREnabled && localStorage.getItem('autoRefresh') === 'true') 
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

  const sortedOrders = data?.orders
  ? [...data.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  : [];
  
  return {
    orders: sortedOrders,
    totalCount: data?.totalCount || 0,
    isLoading,
    error,
    refetch,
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
    queryFn: () => USE_MOCK ? mockGetOrderById(id) : getOrderById(id),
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
