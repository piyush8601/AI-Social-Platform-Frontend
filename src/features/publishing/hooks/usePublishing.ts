import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePosts } from '../../posts/hooks/usePosts';
import { publishingApi } from '../services/publishing.api';
import type { PublishingJob } from '../../../types/publishing.types';

export const publishingKeys = { all: ['publishing'] as const, job: (id: string) => ['publishing', 'job', id] as const, history: (postId: string) => ['publishing', 'history', postId] as const };
export function usePostPublishingHistory(postId: string) { return useQuery({ queryKey: publishingKeys.history(postId), queryFn: () => publishingApi.history(postId), enabled: Boolean(postId) }); }
export function usePublishingJob(jobId: string) { return useQuery({ queryKey: publishingKeys.job(jobId), queryFn: () => publishingApi.job(jobId), enabled: Boolean(jobId), refetchInterval: (query) => ['QUEUED', 'SCHEDULED', 'PROCESSING'].includes(query.state.data?.status || '') ? 5000 : false }); }

export function usePublishNow() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ postId, key }: { postId: string; key: string }) => publishingApi.publish(postId, key), onSuccess: (_job, input) => { void client.invalidateQueries({ queryKey: ['posts'] }); void client.invalidateQueries({ queryKey: ['dashboard'] }); void client.invalidateQueries({ queryKey: publishingKeys.history(input.postId) }); void client.invalidateQueries({ queryKey: publishingKeys.all }); } });
}

export function useSchedulePost() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ postId, input, key }: { postId: string; input: { scheduledAt: string }; key: string }) => publishingApi.schedule(postId, input, key), onSuccess: (_job, input) => { void client.invalidateQueries({ queryKey: ['posts'] }); void client.invalidateQueries({ queryKey: ['dashboard'] }); void client.invalidateQueries({ queryKey: publishingKeys.history(input.postId) }); void client.invalidateQueries({ queryKey: publishingKeys.all }); } });
}

export function usePublishingOverview() {
  const posts = usePosts();
  const eligible = (posts.data || []).filter((post) => post.status === 'APPROVED');
  const tracked = (posts.data || []).filter((post) => ['SCHEDULED', 'QUEUED', 'PROCESSING', 'PUBLISHED', 'FAILED'].includes(post.status));
  const historyQueries = useQueries({ queries: tracked.map((post) => ({ queryKey: publishingKeys.history(post.id), queryFn: () => publishingApi.history(post.id), staleTime: 5000 })) });
  const isPending = posts.isPending || historyQueries.some((query) => query.isPending);
  const error = posts.error || historyQueries.find((query) => query.isError)?.error;
  const jobs: PublishingJob[] = historyQueries.flatMap((query, index) => (query.data || []).map((job) => ({ ...job, post: tracked[index] })));
  jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return { posts: posts.data || [], eligible, jobs, isPending, error, isError: Boolean(error), refetch: posts.refetch };
}
