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
  return { ...data, updatedAt: data.lastModified } as Order;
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

