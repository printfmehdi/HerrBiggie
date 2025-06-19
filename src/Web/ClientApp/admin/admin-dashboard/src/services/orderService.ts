import { Order, OrderStatus, OrdersResponse, UpdateOrderStatusCommand } from '../types';

// Base API URL
const API_URL = '/api/AdminOrders';

/**
 * Get all orders with optional status filter
 * @param status - Optional status filter
 * @returns Promise with orders response
 */
export const getOrders = async (
  status?: OrderStatus,
  page = 1,
  pageSize = 20
): Promise<OrdersResponse> => {
  const params = new URLSearchParams();
  if (status) {
    params.append('status', status);
  }
  params.append('page', page.toString());
  params.append('pageSize', pageSize.toString());

  const url = `${API_URL}/orders?${params.toString()}`;
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch orders: ${response.status}`);
  }

  return await response.json();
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

  return await response.json();
};

/**
 * Update order status
 * @param id - Order ID
 * @param status - New status
 * @returns Promise with void result
 */
export const updateOrderStatus = async (id: number, status: OrderStatus): Promise<void> => {
  const command: UpdateOrderStatusCommand = { status };
  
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
export const mockGetOrders = async (
  status?: OrderStatus,
  page = 1,
  pageSize = 20
): Promise<OrdersResponse> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock data
  const mockOrders: Order[] = [
    {
      id: 1,
      status: 'Pending',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.50 },
        { id: 2, name: 'Cola', quantity: 1, price: 2.50 }
      ],
      totalPrice: 10.00,
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
    },
    {
      id: 2,
      status: 'Pending',
      items: [
        { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.50 },
      ],
      totalPrice: 7.00,
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(), // 15 minutes ago
    },
    {
      id: 3,
      status: 'Preparing',
      items: [
        { id: 3, name: 'Veggie Döner', quantity: 1, price: 6.50, 
          modifications: [
            { id: 1, type: 'added', name: 'Käse' },
            { id: 2, type: 'removed', name: 'Zwiebeln' }
          ]
        }
      ],
      totalPrice: 6.50,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
    },
    {
      id: 4,
      status: 'Ready',
      items: [
        { id: 4, name: 'Döner Box', quantity: 2, price: 6.00 }
      ],
      totalPrice: 12.00,
      createdAt: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
    }
  ];
  
  // Filter by status if provided
  const filteredOrders = status
    ? mockOrders.filter(order => order.status === status)
    : mockOrders;

  const paginatedOrders = filteredOrders.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return {
    orders: paginatedOrders,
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
          modifications: [
            { id: 1, type: 'added', name: 'Käse' },
            { id: 2, type: 'removed', name: 'Zwiebeln' }
          ]
        },
        { 
          id: 4, 
          name: 'Pommes', 
          quantity: 1, 
          price: 3.00
        }
      ],
      totalPrice: 9.50,
      createdAt: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
      customerName: 'Max Mustermann',
      customerPhone: '+49 123 4567890',
      notes: 'Bitte extra scharf!'
    };
  }
  
  // Generic mock for any other ID
  return {
    id,
    status: 'Pending',
    items: [
      { id: 1, name: 'Döner Kebab', quantity: 1, price: 7.50 },
      { id: 2, name: 'Cola', quantity: 1, price: 2.50 }
    ],
    totalPrice: 10.00,
    createdAt: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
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

