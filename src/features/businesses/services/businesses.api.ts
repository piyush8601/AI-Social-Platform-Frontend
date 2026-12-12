import api from '../../../services/api';
import type { Business, BusinessInput } from '../../../types/business.types';

export const businessesApi = {
  list: async () => (await api.get<Business[]>('/businesses')).data,
  get: async (id: string) => (await api.get<Business>(`/businesses/${id}`)).data,
  create: async (input: BusinessInput) => (await api.post<Business>('/businesses', input)).data,
  update: async (id: string, input: Partial<BusinessInput>) => (await api.patch<Business>(`/businesses/${id}`, input)).data,
  remove: async (id: string) => api.delete(`/businesses/${id}`),
};
