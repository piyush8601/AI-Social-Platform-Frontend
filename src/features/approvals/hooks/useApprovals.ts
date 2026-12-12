import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { approvalsApi } from '../services/approvals.api';
import { postKeys } from '../../posts/hooks/usePosts';

export const approvalKeys = { all: ['approvals'] as const, pending: ['approvals', 'pending'] as const, history: (postId: string) => ['approvals', 'history', postId] as const };
export function usePendingApprovals() { return useQuery({ queryKey: approvalKeys.pending, queryFn: approvalsApi.pending }); }
export function useApprovalHistory(postId: string) { return useQuery({ queryKey: approvalKeys.history(postId), queryFn: () => approvalsApi.history(postId), enabled: Boolean(postId) }); }
export function useApprovalRecords() { return useQuery({ queryKey: approvalKeys.all, queryFn: approvalsApi.list }); }
function refreshApprovalData(client: ReturnType<typeof useQueryClient>) {
  void client.invalidateQueries({ queryKey: approvalKeys.pending });
  void client.invalidateQueries({ queryKey: approvalKeys.all });
  void client.invalidateQueries({ queryKey: postKeys.all });
  void client.invalidateQueries({ queryKey: ['dashboard'] });
}
export function useApprovePost() { const client = useQueryClient(); return useMutation({ mutationFn: approvalsApi.approve, onSuccess: () => refreshApprovalData(client) }); }
export function useRejectPost() { const client = useQueryClient(); return useMutation({ mutationFn: ({ postId, reason }: { postId: string; reason: string }) => approvalsApi.reject(postId, reason), onSuccess: (_result, variables) => { refreshApprovalData(client); void client.invalidateQueries({ queryKey: approvalKeys.history(variables.postId) }); } }); }
