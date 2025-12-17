import * as signalR from '@microsoft/signalr';
import { Order, PaymentMethod, PaymentStatus } from '../types';
import { API_BASE_URL } from './api';

// Event handler types
type OrderCreatedHandler = (order: Order) => void;
type OrderUpdatedHandler = (order: Order) => void;

// SignalR connection
let connection: signalR.HubConnection | null = null;

// Event handlers
const orderCreatedHandlers: OrderCreatedHandler[] = [];
const orderUpdatedHandlers: OrderUpdatedHandler[] = [];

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
  
const normalizePaymentField = <TValue>(
  primary?: TValue,
  fallback?: TValue,
  defaultValue: TValue | null = null,
) => primary ?? fallback ?? defaultValue;

const normalizeOrder = (order: any): Order => ({
  ...order,
  createdAt: order.createdAt ?? order.created,
  updatedAt: order.updatedAt ?? order.lastModified,
  payment: {
    status: normalizePaymentField<PaymentStatus>(order.payment?.status, order.payment?.Status, 'Pending'),
    method: normalizePaymentField<PaymentMethod>(order.payment?.method, order.payment?.Method, 'Cash'),
    provider: normalizePaymentField<string | null>(order.payment?.provider, order.payment?.Provider),
    intentId: normalizePaymentField<string | null>(order.payment?.intentId, order.payment?.IntentId),
    paidAt: normalizePaymentField<string | null>(order.payment?.paidAt, order.payment?.PaidAt),
    failureCode: normalizePaymentField<string | null>(order.payment?.failureCode, order.payment?.FailureCode),
    failureMessage: normalizePaymentField<string | null>(order.payment?.failureMessage, order.payment?.FailureMessage),
  },
});

  // Set up event handlers
  connection.on('OrderCreated', (order: Order) => {
    const normalized = normalizeOrder(order);
    console.log('SignalR: Order created', normalized);
    orderCreatedHandlers.forEach(handler => handler(normalized));
  });

  connection.on('OrderUpdated', (order: Order) => {
    const normalized = normalizeOrder(order);
    console.log('SignalR: Order updated', normalized);
    orderUpdatedHandlers.forEach(handler => handler(normalized));
  });

  connection.on('OrderPaymentUpdated', (order: Order) => {
    const normalized = normalizeOrder(order);
    console.log('SignalR: Order payment updated', normalized);
    orderUpdatedHandlers.forEach(handler => handler(normalized));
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

