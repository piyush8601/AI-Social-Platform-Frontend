import api from '../../../services/api';
import type { PostStatus, SocialPlatform } from '../../../types/post.types';

export interface DashboardPost {
  id: string;
  businessId: string;
  businessName: string;
  topic: string;
  caption: string;
  hashtags: string[];
  cta: string | null;
  platforms: SocialPlatform[];
  status: PostStatus;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type DashboardActivityType = 'APPROVED' | 'REJECTED' | 'SCHEDULED' | 'PUBLISHED' | 'FAILED';
export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  postId: string;
  topic: string;
  businessName: string;
  createdAt: string;
  message?: string;
}
export interface DashboardOverview {
  stats: {
    totalPosts: number;
    draftPosts: number;
    pendingApprovals: number;
    scheduledPosts: number;
    publishedPosts: number;
    failedPublishingJobs: number;
  };
  recentPosts: DashboardPost[];
  recentActivity: DashboardActivity[];
}

export async function getDashboardData(postLimit = 5, activityLimit = 8) {
  return (await api.get<DashboardOverview>('/dashboard/overview', { params: { postLimit, activityLimit } })).data;
}
