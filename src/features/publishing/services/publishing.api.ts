import api from '../../../services/api';
import type { PublishingJob, ScheduleInput } from '../../../types/publishing.types';
export const publishingApi = {
  publish: async (postId: string, key: string) => (await api.post<PublishingJob>(`/publishing/${postId}/publish`, undefined, { headers: { 'Idempotency-Key': key } })).data,
  schedule: async (postId: string, input: ScheduleInput, key: string) => (await api.post<PublishingJob>(`/publishing/${postId}/schedule`, input, { headers: { 'Idempotency-Key': key } })).data,
  job: async (jobId: string) => (await api.get<PublishingJob>(`/publishing/jobs/${jobId}`)).data,
  history: async (postId: string) => (await api.get<PublishingJob[]>(`/publishing/posts/${postId}/history`)).data,
};
