import { useQuery } from '@tanstack/react-query';
import { getDashboardData } from '../services/dashboard.api';
export const dashboardKey = ['dashboard', 'derived'] as const;
export function useDashboard() { return useQuery({ queryKey: dashboardKey, queryFn: () => getDashboardData(), staleTime: 15_000, refetchOnWindowFocus: true }); }
