import { axiosClient } from './axiosClient';
import { Challan, ChallanStatus, PaginatedResponse } from '../types';

export const challansApi = {
  findAll: async (params: {
    page?: number;
    limit?: number;
    status?: ChallanStatus;
    customerId?: number;
  }): Promise<PaginatedResponse<Challan>> => {
    const response = await axiosClient.get<PaginatedResponse<Challan>>('/challans', { params });
    return response.data;
  },

  findById: async (id: number): Promise<Challan> => {
    const response = await axiosClient.get<Challan>(`/challans/${id}`);
    return response.data;
  },

  create: async (data: { customerId: number; items: { productId: number; quantity: number }[] }): Promise<Challan> => {
    const response = await axiosClient.post<Challan>('/challans', data);
    return response.data;
  },

  update: async (
    id: number,
    data: { customerId?: number; items?: { productId: number; quantity: number }[] }
  ): Promise<Challan> => {
    const response = await axiosClient.put<Challan>(`/challans/${id}`, data);
    return response.data;
  },

  confirm: async (id: number): Promise<Challan> => {
    const response = await axiosClient.post<Challan>(`/challans/${id}/confirm`);
    return response.data;
  },

  cancel: async (id: number): Promise<Challan> => {
    const response = await axiosClient.post<Challan>(`/challans/${id}/cancel`);
    return response.data;
  },
};
