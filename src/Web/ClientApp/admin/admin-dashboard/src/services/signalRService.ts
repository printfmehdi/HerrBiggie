import * as signalR from '@microsoft/signalr';
import { Order } from '../types';
import { API_BASE_URL } from './api';

// Event handler types
type OrderCreatedHandler = (order: Order) => void;
type OrderUpdatedHandler = (order: Order) => void;
type OrderPaymentUpdatedHandler = (order: Order) => void;
type OrderPaidHandler = (order: Order) => void;

// SignalR connection
let connection: signalR.HubConnection | null = null;

// Event handlers
const orderCreatedHandlers: OrderCreatedHandler[] = [];
const orderUpdatedHandlers: OrderUpdatedHandler[] = [];
const orderPaymentUpdatedHandlers: OrderPaymentUpdatedHandler[] = [];
const orderPaidHandlers: OrderPaidHandler[] = [];

/**
 * Initialize SignalR connection
 */
export const initializeSignalR = async (): Promise<void> => {
  // If already connected, do nothing
  if (connection && connection.state === signalR.HubConnectionState.Connected) {
    return;
  }
  
  // Create new connection
  connection = new signalR.HubConnectionBuilder()
    .withUrl(`${API_BASE_URL}/hubs/order`, {
      accessTokenFactory: () => localStorage.getItem('authToken') || '',
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();
  
  // Set up event handlers
  connection.on('OrderCreated', (order: Order) => {
    console.log('SignalR: Order created', order);
    orderCreatedHandlers.forEach(handler => handler(order));
  });
  
  connection.on('OrderUpdated', (order: Order) => {
    console.log('SignalR: Order updated', order);
    orderUpdatedHandlers.forEach(handler => handler(order));
  });

  connection.on('OrderPaymentUpdated', (order: Order) => {
    console.log('SignalR: Order payment updated', order);
    orderPaymentUpdatedHandlers.forEach(handler => handler(order));
  });

  connection.on('OrderPaid', (order: Order) => {
    console.log('SignalR: Order paid', order);
    orderPaidHandlers.forEach(handler => handler(order));
  });
  
  // Start connection
  try {
    await connection.start();
    console.log('SignalR connected');
  } catch (err) {
    console.error('SignalR connection failed', err);
  }
};

/**
 * Stop SignalR connection
 */
export const stopSignalR = async (): Promise<void> => {
  if (connection) {
    await connection.stop();
    connection = null;
    console.log('SignalR disconnected');
  }
};

/**
 * Register handler for OrderCreated event
 * @param handler - Function to call when an order is created
 * @returns Function to unregister the handler
 */
export const onOrderCreated = (handler: OrderCreatedHandler): () => void => {
  orderCreatedHandlers.push(handler);
  return () => {
    const index = orderCreatedHandlers.indexOf(handler);
    if (index !== -1) {
      orderCreatedHandlers.splice(index, 1);
    }
  };
};

/**
 * Register handler for OrderUpdated event
 * @param handler - Function to call when an order is updated
 * @returns Function to unregister the handler
 */
export const onOrderUpdated = (handler: OrderUpdatedHandler): () => void => {
  orderUpdatedHandlers.push(handler);
  return () => {
    const index = orderUpdatedHandlers.indexOf(handler);
    if (index !== -1) {
      orderUpdatedHandlers.splice(index, 1);
    }
  };
};

/**
 * Register handler for OrderPaymentUpdated event
 * @param handler - Function to call when an order payment status is updated
 * @returns Function to unregister the handler
 */
export const onOrderPaymentUpdated = (handler: OrderPaymentUpdatedHandler): () => void => {
  orderPaymentUpdatedHandlers.push(handler);
  return () => {
    const index = orderPaymentUpdatedHandlers.indexOf(handler);
    if (index !== -1) {
      orderPaymentUpdatedHandlers.splice(index, 1);
    }
  };
};

/**
 * Register handler for OrderPaid event
 * @param handler - Function to call when an order payment succeeds
 * @returns Function to unregister the handler
 */
export const onOrderPaid = (handler: OrderPaidHandler): () => void => {
  orderPaidHandlers.push(handler);
  return () => {
    const index = orderPaidHandlers.indexOf(handler);
    if (index !== -1) {
      orderPaidHandlers.splice(index, 1);
    }
  };
};

/**
 * Check if SignalR is connected
 * @returns Boolean indicating if SignalR is connected
 */
export const isSignalRConnected = (): boolean => {
  return connection !== null && connection.state === signalR.HubConnectionState.Connected;
};

/**
 * Mock implementation for development
 */
export const mockOrderCreated = (order: Order): void => {
  orderCreatedHandlers.forEach(handler => handler(order));
};

export const mockOrderUpdated = (order: Order): void => {
  orderUpdatedHandlers.forEach(handler => handler(order));
};

export const mockOrderPaymentUpdated = (order: Order): void => {
  orderPaymentUpdatedHandlers.forEach(handler => handler(order));
};

export const mockOrderPaid = (order: Order): void => {
  orderPaidHandlers.forEach(handler => handler(order));
};
