import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { businessesApi } from '../services/businesses.api';
import type { BusinessInput } from '../../../types/business.types';

export const businessKeys = {
  all: ['businesses'] as const,
  detail: (id: string) => ['businesses', id] as const,
};

export function useBusinesses() {
  return useQuery({ queryKey: businessKeys.all, queryFn: businessesApi.list });
}

export function useBusiness(id: string) {
  return useQuery({ queryKey: businessKeys.detail(id), queryFn: () => businessesApi.get(id), enabled: Boolean(id) });
}

export function useCreateBusiness() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: BusinessInput) => businessesApi.create(input), onSuccess: () => client.invalidateQueries({ queryKey: businessKeys.all }) });
}

export function useUpdateBusiness() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<BusinessInput> }) => businessesApi.update(id, input), onSuccess: (business) => { client.setQueryData(businessKeys.detail(business.id), business); return client.invalidateQueries({ queryKey: businessKeys.all }); } });
}

export function useDeleteBusiness() {
  const client = useQueryClient();
  return useMutation({ mutationFn: businessesApi.remove, onSuccess: (_result, id) => { client.removeQueries({ queryKey: businessKeys.detail(id) }); return client.invalidateQueries({ queryKey: businessKeys.all }); } });
}
