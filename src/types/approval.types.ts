import type { Post } from './post.types';

export interface Approval {
    id: string;
    postId: string;
    action: 'APPROVED' | 'REJECTED';
    reason: string | null;
    reviewerId: string | null;
    createdAt: string;
    post?: Post;
}

export interface RejectInput {
    reason: string;
}
