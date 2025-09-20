// Order status types
export type OrderStatus = 'Pending' | 'Preparing' | 'Ready' | 'PickedUp' | 'Cancelled';

// Ingredient modification types
export interface Modification {
  id: number;
  type: 'added' | 'removed';
  name: string;
}

// Order item types
export interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  category: string;
  isVeggie: boolean;
  portionSize: 'Normal' | 'Small' | 'Large' | 'ExtraLarge';
  modifications?: Modification[];
}

// Order types
export interface Order {
  id: number;
  status: OrderStatus;
  items: OrderItem[];
  totalPrice: number;
  createdAt: string;
  updatedAt?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  customerNote?: string;
}

// API request/response types
export interface UpdateOrderStatusCommand {
  orderId: number;
  status: OrderStatus;
}

export interface OrdersResponse {
  orders: Order[];
  totalCount: number;
}

// Settings types
export interface DashboardSettings {
  soundEnabled: boolean;
  autoRefresh: boolean;
  refreshInterval: number;
  darkMode: boolean;
}


export interface Voucher {
  id: number;
  code: string;
  discountPercentage: number;
  expiryDate?: string;
  isUsed: boolean;
}

export interface AdminProduct {
  id: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  categoryName: string;
  isAvailable: boolean;
}
