// import { renderHook, act } from '@testing-library/react-hooks';
// import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// import { useOrders, useOrder } from './useOrders';
// import { mockGetOrders, mockUpdateOrderStatus } from '../services/orderService';
// import { initializeSignalR, isSignalRConnected } from '../services/signalRService';

// // Mock the services
// jest.mock('../services/orderService', () => ({
//   mockGetOrders: jest.fn(),
//   mockUpdateOrderStatus: jest.fn(),
// }));

// jest.mock('../services/signalRService', () => ({
//   initializeSignalR: jest.fn(),
//   onOrderCreated: jest.fn(() => jest.fn()),
//   onOrderUpdated: jest.fn(() => jest.fn()),
//   isSignalRConnected: jest.fn(),
// }));

// // Mock localStorage
// const localStorageMock = {
//   getItem: jest.fn(),
//   setItem: jest.fn(),
//   clear: jest.fn(),
// };
// Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// describe('useOrders', () => {
//   let queryClient: QueryClient;
//   let wrapper: React.FC<{ children: React.ReactNode }>;

//   beforeEach(() => {
//     queryClient = new QueryClient({
//       defaultOptions: {
//         queries: {
//           retry: false,
//         },
//       },
//     });
//     wrapper = ({ children }) => (
//       <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//     );
    
//     // Reset mocks
//     jest.clearAllMocks();
    
//     // Mock localStorage
//     localStorageMock.getItem.mockImplementation((key) => {
//       if (key === 'soundEnabled') return 'true';
//       if (key === 'autoRefresh') return 'true';
//       if (key === 'refreshInterval') return '30';
//       return null;
//     });
    
//     // Mock SignalR
//     (initializeSignalR as jest.Mock).mockResolvedValue(undefined);
//     (isSignalRConnected as jest.Mock).mockReturnValue(true);
    
//     // Mock orders data
//     (mockGetOrders as jest.Mock).mockResolvedValue({
//       orders: [
//         {
//           id: 1,
//           status: 'Pending',
//           items: [{ id: 1, name: 'Test Item', quantity: 1, price: 10 }],
//           totalPrice: 10,
//           createdAt: new Date().toISOString(),
//         },
//       ],
//       totalCount: 1,
//     });
//   });

//   test('should fetch orders on mount', async () => {
//     const { result, waitFor } = renderHook(() => useOrders(), { wrapper });
    
//     // Initially loading
//     expect(result.current.isLoading).toBe(true);
    
//     // Wait for data to load
//     await waitFor(() => !result.current.isLoading);
    
//     // Check if data is loaded
//     expect(result.current.orders).toHaveLength(1);
//     expect(result.current.orders[0].id).toBe(1);
//     expect(mockGetOrders).toHaveBeenCalledTimes(1);
//   });

//   test('should update order status', async () => {
//     (mockUpdateOrderStatus as jest.Mock).mockResolvedValue(undefined);
    
//     const { result, waitFor } = renderHook(() => useOrders(), { wrapper });
    
//     // Wait for data to load
//     await waitFor(() => !result.current.isLoading);
    
//     // Update order status
//     await act(async () => {
//       await result.current.updateOrderStatus(1, 'Preparing');
//     });
    
//     // Check if update was called
//     expect(mockUpdateOrderStatus).toHaveBeenCalledWith(1, 'Preparing');
//   });

//   test('should initialize SignalR', async () => {
//     const { waitFor } = renderHook(() => useOrders(), { wrapper });
    
//     // Wait for SignalR to initialize
//     await waitFor(() => {
//       expect(initializeSignalR).toHaveBeenCalledTimes(1);
//     });
//   });

//   test('should fall back to polling when SignalR is disconnected', async () => {
//     // Mock SignalR as disconnected
//     (isSignalRConnected as jest.Mock).mockReturnValue(false);
    
//     const { result, waitFor } = renderHook(() => useOrders(), { wrapper });
    
//     // Wait for data to load
//     await waitFor(() => !result.current.isLoading);
    
//     // Check if SignalR connection status is reported correctly
//     expect(result.current.isSignalRConnected).toBe(false);
//   });
// });

// describe('useOrder', () => {
//   let queryClient: QueryClient;
//   let wrapper: React.FC<{ children: React.ReactNode }>;

//   beforeEach(() => {
//     queryClient = new QueryClient({
//       defaultOptions: {
//         queries: {
//           retry: false,
//         },
//       },
//     });
//     wrapper = ({ children }) => (
//       <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
//     );
    
//     // Reset mocks
//     jest.clearAllMocks();
    
//     // Mock orders data
//     (mockGetOrders as jest.Mock).mockResolvedValue({
//       orders: [
//         {
//           id: 1,
//           status: 'Pending',
//           items: [{ id: 1, name: 'Test Item', quantity: 1, price: 10 }],
//           totalPrice: 10,
//           createdAt: new Date().toISOString(),
//         },
//       ],
//       totalCount: 1,
//     });
//   });

//   test('should fetch a single order by ID', async () => {
//     const { result, waitFor } = renderHook(() => useOrder(1), { wrapper });
    
//     // Initially loading
//     expect(result.current.isLoading).toBe(true);
    
//     // Wait for data to load
//     await waitFor(() => !result.current.isLoading);
    
//     // Check if data is loaded
//     expect(result.current.order).toBeDefined();
//     expect(result.current.order?.id).toBe(1);
//     expect(mockGetOrders).toHaveBeenCalledTimes(1);
//   });

//   test('should update order status', async () => {
//     (mockUpdateOrderStatus as jest.Mock).mockResolvedValue(undefined);
    
//     const { result, waitFor } = renderHook(() => useOrder(1), { wrapper });
    
//     // Wait for data to load
//     await waitFor(() => !result.current.isLoading);
    
//     // Update order status
//     await act(async () => {
//       await result.current.updateStatus('Preparing');
//     });
    
//     // Check if update was called
//     expect(mockUpdateOrderStatus).toHaveBeenCalledWith(1, 'Preparing');
//   });
// });

