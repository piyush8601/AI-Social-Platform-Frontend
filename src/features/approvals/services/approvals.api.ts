import api from '../../../services/api';
import type { Approval } from '../../../types/approval.types';
import type { Post } from '../../../types/post.types';
export const approvalsApi = {
  list: async () => (await api.get<Approval[]>('/approvals')).data,
  pending: async () => (await api.get<Post[]>('/approvals/pending')).data,
  history: async (postId: string) => (await api.get<Approval[]>(`/approvals/history/${postId}`)).data,
  approve: async (postId: string) => (await api.post<Approval>(`/approvals/${postId}/approve`)).data,
  reject: async (postId: string, reason: string) => (await api.post<Approval>(`/approvals/${postId}/reject`, { reason })).data,
};
