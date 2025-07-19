import { Voucher } from '../types';
import { API_BASE_URL } from './api';

const API_URL = `${API_BASE_URL}/api/AdminOrders`;

export const getVouchers = async (): Promise<Voucher[]> => {
  const response = await fetch(`${API_URL}/vouchers`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch vouchers: ${response.status}`);
  }

  return await response.json();
};

export const createVoucher = async (voucher: Omit<Voucher, 'id'>): Promise<number> => {
  const response = await fetch(`${API_URL}/vouchers`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
    body: JSON.stringify(voucher),
  });

  if (!response.ok) {
    throw new Error(`Failed to create voucher: ${response.status}`);
  }

  const id = await response.json();
  return id as number;
};

export const deleteVoucher = async (id: number): Promise<void> => {
  const response = await fetch(`${API_URL}/vouchers/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete voucher: ${response.status}`);
  }
};
