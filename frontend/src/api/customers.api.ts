import { axiosClient } from './axiosClient';
import { Customer, CustomerFollowUp, CustomerStatus, CustomerType, PaginatedResponse } from '../types';

export const customersApi = {
  findAll: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: CustomerStatus;
    type?: CustomerType;
  }): Promise<PaginatedResponse<Customer>> => {
    const response = await axiosClient.get<PaginatedResponse<Customer>>('/customers', { params });
    return response.data;
  },

  findById: async (id: number): Promise<Customer> => {
    const response = await axiosClient.get<Customer>(`/customers/${id}`);
    return response.data;
  },

  create: async (data: Omit<Customer, 'id' | 'createdAt' | 'createdById'>): Promise<Customer> => {
    const response = await axiosClient.post<Customer>('/customers', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Omit<Customer, 'id' | 'createdAt' | 'createdById'>>): Promise<Customer> => {
    const response = await axiosClient.put<Customer>(`/customers/${id}`, data);
    return response.data;
  },

  addFollowup: async (customerId: number, note: string): Promise<CustomerFollowUp> => {
    const response = await axiosClient.post<CustomerFollowUp>(`/customers/${customerId}/followups`, { note });
    return response.data;
  },
};
