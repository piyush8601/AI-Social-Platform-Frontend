import api from '../../../services/api';
import type { Post, PostFilters, PostInput } from '../../../types/post.types';
export const postsApi = {
  list: async (filters: PostFilters = {}) => (await api.get<Post[]>('/posts', { params: filters })).data,
  get: async (id: string) => (await api.get<Post>(`/posts/${id}`)).data,
  create: async (input: PostInput) => (await api.post<Post>('/posts', input)).data,
  update: async (id: string, input: Partial<PostInput>) => (await api.patch<Post>(`/posts/${id}`, input)).data,
  remove: async (id: string) => api.delete(`/posts/${id}`),
  submit: async (id: string) => (await api.patch<Post>(`/posts/${id}/submit`)).data,
};
