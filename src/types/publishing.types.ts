import type { Post, SocialPlatform } from './post.types';

export type PublishingStatus = 'QUEUED' | 'SCHEDULED' | 'PROCESSING' | 'PUBLISHED' | 'FAILED';

export type PlatformPublishingStatus = 'PENDING' | 'PROCESSING' | 'PUBLISHED' | 'FAILED';

export interface PlatformResult { 
    id: string; 
    jobId: string; 
    platform: SocialPlatform; 
    status: PlatformPublishingStatus; 
    externalPostId: string | null; 
    errorMessage: string | null; 
    attempts: number; 
    createdAt: string; 
}

export interface PublishingJob { 
    id: string; 
    postId: string; 
    post?: Post; 
    idempotencyKey?: string;
    status: PublishingStatus; 
    scheduledAt: string | null; 
    attempts: number; 
    errorMessage: string | null; 
    createdAt: string; 
    updatedAt: string; 
    startedAt?: string | null; 
    completedAt: string | null; 
    contentSnapshot?: { 
        caption: string; 
        hashtags: string[]; 
        cta: string | null 
    }; 
    platformResults?: PlatformResult[]; 
}
export interface ScheduleInput { 
    scheduledAt: string; 
}
