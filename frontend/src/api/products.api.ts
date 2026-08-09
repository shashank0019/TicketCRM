import { axiosClient } from './axiosClient';
import { Product, StockMovement, MovementType, PaginatedResponse } from '../types';

export const productsApi = {
  findAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    belowMinStock?: boolean;
  }): Promise<PaginatedResponse<Product>> => {
    const response = await axiosClient.get<PaginatedResponse<Product>>('/products', { params });
    return response.data;
  },

  findById: async (id: number): Promise<Product> => {
    const response = await axiosClient.get<Product>(`/products/${id}`);
    return response.data;
  },

  create: async (data: Omit<Product, 'id' | 'createdAt' | 'currentStock'>): Promise<Product> => {
    const response = await axiosClient.post<Product>('/products', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Omit<Product, 'id' | 'createdAt' | 'currentStock'>>): Promise<Product> => {
    const response = await axiosClient.put<Product>(`/products/${id}`, data);
    return response.data;
  },

  getStockMovements: async (
    id: number,
    params: { page?: number; limit?: number }
  ): Promise<PaginatedResponse<StockMovement>> => {
    const response = await axiosClient.get<PaginatedResponse<StockMovement>>(`/products/${id}/stock-movements`, {
      params,
    });
    return response.data;
  },

  adjustStock: async (
    id: number,
    data: { quantityChanged: number; movementType: MovementType; reason: string }
  ): Promise<{ movement: StockMovement; currentStock: number }> => {
    const response = await axiosClient.post<{ movement: StockMovement; currentStock: number }>(
      `/products/${id}/adjust-stock`,
      data
    );
    return response.data;
  },
};
