import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { postsApi } from '../services/posts.api';
import type { PostFilters, PostInput } from '../../../types/post.types';

export const postKeys = {
  all: ['posts'] as const,
  list: (filters: PostFilters) => ['posts', filters] as const,
  detail: (id: string) => ['posts', 'detail', id] as const,
};

export function usePosts(filters: PostFilters = {}) {
  return useQuery({ queryKey: postKeys.list(filters), queryFn: () => postsApi.list(filters) });
}

export function usePost(id: string) {
  return useQuery({ queryKey: postKeys.detail(id), queryFn: () => postsApi.get(id), enabled: Boolean(id) });
}

export function useCreatePost() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: PostInput) => postsApi.create(input), onSuccess: () => { void client.invalidateQueries({ queryKey: postKeys.all }); return client.invalidateQueries({ queryKey: ['dashboard'] }); } });
}

export function useUpdatePost() {
  const client = useQueryClient();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<PostInput> }) => postsApi.update(id, input), onSuccess: (post) => { client.setQueryData(postKeys.detail(post.id), post); void client.invalidateQueries({ queryKey: ['dashboard'] }); return client.invalidateQueries({ queryKey: postKeys.all }); } });
}

export function useDeletePost() {
  const client = useQueryClient();
  return useMutation({ mutationFn: postsApi.remove, onSuccess: (_result, id) => { client.removeQueries({ queryKey: postKeys.detail(id) }); void client.invalidateQueries({ queryKey: ['dashboard'] }); return client.invalidateQueries({ queryKey: postKeys.all }); } });
}

export function useSubmitPost() {
  const client = useQueryClient();
  return useMutation({ mutationFn: postsApi.submit, onSuccess: () => { void client.invalidateQueries({ queryKey: ['dashboard'] }); return client.invalidateQueries({ queryKey: postKeys.all }); } });
}
