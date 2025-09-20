import * as signalR from '@microsoft/signalr';

let connection = null;
const orderUpdatedHandlers = [];
const productAvailabilityUpdatedHandlers = [];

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
    orderUpdatedHandlers.forEach(handler => handler(order));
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

export function isSignalRConnected() {
  return connection && connection.state === signalR.HubConnectionState.Connected;
}
