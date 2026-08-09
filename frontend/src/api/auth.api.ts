import { axiosClient } from './axiosClient';
import { Role } from '../types';

export interface LoginResponse {
  user: {
    id: number;
    name: string;
    email: string;
    role: Role;
  };
  token: string;
}

export const authApi = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>('/auth/login', { email, password });
    return response.data;
  },
  register: async (data: { name: string; email: string; passwordHash: string; role: Role }): Promise<LoginResponse> => {
    const response = await axiosClient.post<LoginResponse>('/auth/register', {
      name: data.name,
      email: data.email,
      password: data.passwordHash,
      role: data.role,
    });
    return response.data;
  },
};
