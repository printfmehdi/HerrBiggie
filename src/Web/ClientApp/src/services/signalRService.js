import * as signalR from '@microsoft/signalr';

let connection = null;
const orderUpdatedHandlers = [];
const productAvailabilityUpdatedHandlers = [];
const orderPaymentUpdatedHandlers = [];
const orderPaidHandlers = [];

const baseUrl = process.env.REACT_APP_API_BASE_URL;

export async function initializeSignalR() {
  if (connection && connection.state === signalR.HubConnectionState.Connected) {
    return;
  }

  connection = new signalR.HubConnectionBuilder()
    .withUrl(`${baseUrl}/hubs/order`)
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

  connection.on('OrderUpdated', order => {
    const normalized = normalizeOrder(order);
    orderUpdatedHandlers.forEach(handler => handler(normalized));
  });

  connection.on('OrderPaymentUpdated', order => {
    const normalized = normalizeOrder(order);
    orderPaymentUpdatedHandlers.forEach(handler => handler(normalized));
  });

  connection.on('OrderPaid', order => {
    const normalized = normalizeOrder(order);
    orderPaidHandlers.forEach(handler => handler(normalized));
  });

  connection.on('ProductAvailabilityUpdated', update => {
    productAvailabilityUpdatedHandlers.forEach(handler => handler(update));
  });

  try {
    await connection.start();
    console.log('SignalR connected');
  } catch (err) {
    console.error('SignalR connection failed', err);
  }
}

export function onOrderUpdated(handler) {
  orderUpdatedHandlers.push(handler);
  return () => {
    const idx = orderUpdatedHandlers.indexOf(handler);
    if (idx !== -1) {
      orderUpdatedHandlers.splice(idx, 1);
    }
  };
}

export function onProductAvailabilityUpdated(handler) {
  productAvailabilityUpdatedHandlers.push(handler);
  return () => {
    const idx = productAvailabilityUpdatedHandlers.indexOf(handler);
    if (idx !== -1) {
      productAvailabilityUpdatedHandlers.splice(idx, 1);
    }
  };
}

export function onOrderPaymentUpdated(handler) {
  orderPaymentUpdatedHandlers.push(handler);
  return () => {
    const idx = orderPaymentUpdatedHandlers.indexOf(handler);
    if (idx !== -1) {
      orderPaymentUpdatedHandlers.splice(idx, 1);
    }
  };
}

export function onOrderPaid(handler) {
  orderPaidHandlers.push(handler);
  return () => {
    const idx = orderPaidHandlers.indexOf(handler);
    if (idx !== -1) {
      orderPaidHandlers.splice(idx, 1);
    }
  };
}

export function isSignalRConnected() {
  return connection && connection.state === signalR.HubConnectionState.Connected;
}

function normalizeOrder(order) {
  if (!order || typeof order !== 'object') {
    return order;
  }

  const normalized = { ...order };

  if (order.createdAt) {
    normalized.createdAt = new Date(order.createdAt);
  }

  if (order.lastModified) {
    normalized.lastModified = new Date(order.lastModified);
  }

  if (Object.prototype.hasOwnProperty.call(order, 'payment')) {
    const payment = order.payment;
    if (payment === null || payment === undefined) {
      normalized.payment = payment;
    } else {
      normalized.payment = {
        ...payment,
        paidAt:
          payment.paidAt === null || payment.paidAt === undefined
            ? payment.paidAt
            : new Date(payment.paidAt),
      };
    }
  }

  return normalized;
}
