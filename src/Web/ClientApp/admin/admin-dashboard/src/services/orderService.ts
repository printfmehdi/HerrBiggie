import { Order, OrderStatus, OrdersResponse, UpdateOrderStatusCommand } from '../types';
import { API_BASE_URL } from './api';

// Base API URL
const API_URL = `${API_BASE_URL}/api/AdminOrders`;

/**
 * Get all orders with optional status filter
 * @param status - Optional status filter
 * @returns Promise with orders response
 */
export const getOrders = async (status?: OrderStatus): Promise<OrdersResponse> => {
  const url = status 
    ? `${API_URL}/orders?status=${status}` 
    : `${API_URL}/orders`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch orders: ${response.status}`);
  }

   const data = await response.json();
  return {
    ...data,
    orders: data.orders.map((o: any) => ({
      ...o,
      updatedAt: o.lastModified,
      customerNote: o.customerNote,
      payment: {
        status: o.payment?.status ?? 'Pending',
        method: o.payment?.method ?? 'Cash',
        provider: o.payment?.provider ?? null,
        intentId: o.payment?.intentId ?? null,
        paidAt: o.payment?.paidAt ?? null,
        failureCode: o.payment?.failureCode ?? null,
        failureMessage: o.payment?.failureMessage ?? null,
      },
    })),
  } as OrdersResponse;
};

/**
 * Get a single order by ID
 * @param id - Order ID
 * @returns Promise with order details
 */
export const getOrderById = async (id: number): Promise<Order> => {
  const response = await fetch(`${API_URL}/orders/${id}`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch order: ${response.status}`);
  }

  const data = await response.json();
  return {
    ...data,
    updatedAt: data.lastModified,
    customerNote: data.customerNote,
    payment: {
      status: data.payment?.status ?? 'Pending',
      method: data.payment?.method ?? 'Cash',
      provider: data.payment?.provider ?? null,
      intentId: data.payment?.intentId ?? null,
      paidAt: data.payment?.paidAt ?? null,
      failureCode: data.payment?.failureCode ?? null,
      failureMessage: data.payment?.failureMessage ?? null,
    },
  } as Order;
};

/**
 * Update order status
 * @param id - Order ID
 * @param status - New status
 * @returns Promise with void result
 */
export const updateOrderStatus = async (id: number, status: OrderStatus): Promise<void> => {
  const command: UpdateOrderStatusCommand = {
    orderId: id,
    status: status,
  };

  const response = await fetch(`${API_URL}/orders/${id}/status`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
    body: JSON.stringify(command),
  });

  if (!response.ok) {
    throw new Error(`Failed to update order status: ${response.status}`);
  }
};

/**
 * Mock implementation for development
 */
export const mockGetOrders = async (status?: OrderStatus): Promise<OrdersResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock data
  const mockOrders: Order[] = [
    {
      id: 1,
      status: 'Pending',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.5, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' },
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.5, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' },
      ],
      totalPrice: 10.0,
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
      payment: {
        status: 'Pending',
        method: 'Cash',
        provider: null,
        intentId: null,
        paidAt: null,
        failureCode: null,
        failureMessage: null,
      },
      customerNote: 'Testnotiz',
    },
    {
      id: 2,
      status: 'Pending',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.5, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' },
      ],
      totalPrice: 7.0,
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
      payment: {
        status: 'Succeeded',
        method: 'Card',
        provider: 'Stripe',
        intentId: 'pi_mock_success',
        paidAt: new Date(Date.now() - 4 * 60000).toISOString(),
        failureCode: null,
        failureMessage: null,
      },
    },
    {
      id: 3,
      status: 'Preparing',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.5, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' },
      ],
      totalPrice: 6.5,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
      payment: {
        status: 'Processing',
        method: 'Card',
        provider: 'Stripe',
        intentId: 'pi_mock_processing',
        paidAt: null,
        failureCode: null,
        failureMessage: null,
      },
    },
    {
      id: 4,
      status: 'Ready',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.5, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' },
      ],
      totalPrice: 12.0,
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
      payment: {
        status: 'Failed',
        method: 'Card',
        provider: 'Stripe',
        intentId: 'pi_mock_failed',
        paidAt: null,
        failureCode: 'card_declined',
        failureMessage: 'Karte wurde abgelehnt',
      },
    },
  ];
  
  // Filter by status if provided
  const filteredOrders = status 
    ? mockOrders.filter(order => order.status === status)
    : mockOrders;
  
  return {
    orders: filteredOrders,
    totalCount: filteredOrders.length
  };
};

/**
 * Mock implementation for getting a single order
 */
export const mockGetOrderById = async (id: number): Promise<Order> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock specific order
  if (id === 2) {
    return {
      id: 2,
      status: 'Preparing',
      items: [
        {
          id: 3,
          name: 'Veggie Döner',
          quantity: 1,
          price: 6.50,
          category: 'Fladenbrot',
          modifications: [
            { id: 1, type: 'added', name: 'Käse' },
            { id: 2, type: 'removed', name: 'Zwiebeln' }
          ],
          isVeggie: true,
          portionSize: 'Normal'
        }
      ],
      totalPrice: 9.50,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
      payment: {
        status: 'Processing',
        method: 'Card',
        provider: 'Stripe',
        intentId: 'pi_mock_processing',
        paidAt: null,
        failureCode: null,
        failureMessage: null,
      },
      customerName: 'Max Mustermann',
      customerPhone: '+49 123 4567890',
      customerNote: 'Bitte extra scharf!'
    };
  }

  // Generic mock for any other ID
  return {
    id,
    status: 'Pending',
    items: [
      { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.50, category: 'Fladenbrot', isVeggie: false, portionSize: 'Normal' }
    ],
    totalPrice: 10.00,
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
    payment: {
      status: 'Pending',
      method: 'Cash',
      provider: null,
      intentId: null,
      paidAt: null,
      failureCode: null,
      failureMessage: null,
    },
  };
};

/**
 * Mock implementation for updating order status
 */
export const mockUpdateOrderStatus = async (id: number, status: OrderStatus): Promise<void> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In a real implementation, this would update the backend
  console.log(`Order ${id} status updated to ${status}`);
};

