import type { PostStatus } from '../../types/post.types';
const labels: Record<PostStatus, string> = { DRAFT: 'Draft', PENDING_APPROVAL: 'Needs review', APPROVED: 'Approved', REJECTED: 'Changes requested', SCHEDULED: 'Scheduled', QUEUED: 'Queued', PROCESSING: 'Publishing', PUBLISHED: 'Published', FAILED: 'Failed' };
export function StatusBadge({ status }: { status: PostStatus | string }) { return <span className={`status status-${status.toLowerCase()}`}>{labels[status as PostStatus] || status}</span>; }
