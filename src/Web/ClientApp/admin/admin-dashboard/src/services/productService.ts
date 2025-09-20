import { API_BASE_URL } from './api';
import { AdminProduct } from '../types';

const API_URL = `${API_BASE_URL}/api/AdminProducts`;

export const getProducts = async (): Promise<AdminProduct[]> => {
  const response = await fetch(`${API_URL}/AdminGetProducts`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load products: ${response.status}`);
  }

  return await response.json();
};

export const updateProductAvailability = async (productId: number, isAvailable: boolean): Promise<void> => {
  const response = await fetch(`${API_URL}/${productId}/availability`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
    body: JSON.stringify({ productId, isAvailable }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update availability: ${response.status}`);
  }
};
