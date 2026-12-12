export type SocialPlatform = 'FACEBOOK' | 'INSTAGRAM';

export type PostStatus = 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SCHEDULED' | 'QUEUED' | 'PROCESSING' | 'PUBLISHED' | 'FAILED';

export interface Post {
  id: string; 
  businessId: string; 
  business?: { 
    id: string; 
    name: string 
  }; 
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

export interface PostInput { 
  businessId: string; 
  topic: string; 
  caption: string; 
  hashtags: string[]; 
  cta?: string; 
  platforms: SocialPlatform[]; 
}

export interface PostFilters { 
  businessId?: string; 
  status?: PostStatus; 
  platform?: SocialPlatform; 
}
