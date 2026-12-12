import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertTriangle, CalendarClock, Check, Clock3, Facebook, Instagram, Play, RefreshCw, Send, Timer, X } from 'lucide-react';
import { useBusinesses } from '../../businesses/hooks/useBusinesses';
import { usePublishingJob, usePublishingOverview, usePublishNow, useSchedulePost } from '../hooks/usePublishing';
import type { Post } from '../../../types/post.types';
import type { PublishingJob, PlatformResult } from '../../../types/publishing.types';
import { PageHeader } from '../../../components/layout/PageHeader';
import { Button } from '../../../components/common/Button';
import { EmptyState } from '../../../components/common/EmptyState';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { Loader } from '../../../components/common/Loader';
import { Modal } from '../../../components/common/Modal';
import { Input } from '../../../components/common/Input';
import { useToast } from '../../../components/common/Toast';
import { getApiError } from '../../../services/api';
import { formatDateTime } from '../../../utils/format';

const scheduleSchema = z.object({ scheduledAt: z.string().min(1, 'Choose a date and time').refine((value) => new Date(value).getTime() > Date.now(), 'Choose a time in the future') });
type ScheduleValues = z.infer<typeof scheduleSchema>;
const localMinDate = () => { const date = new Date(Date.now() + 60_000); date.setMinutes(date.getMinutes() - date.getTimezoneOffset()); return date.toISOString().slice(0, 16); };

function createKey() { return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`; }
function actionKey(storageId: string) { const existing = sessionStorage.getItem(storageId); if (existing) return existing; const key = createKey(); sessionStorage.setItem(storageId, key); return key; }

export function PublishingPage() {
  const [tab, setTab] = useState<'scheduled' | 'history'>('scheduled');
  const [schedulePost, setSchedulePost] = useState<Post | null>(null);
  const [selectedJob, setSelectedJob] = useState<PublishingJob | null>(null);
  const [search, setSearch] = useState('');
  const overview = usePublishingOverview();
  const businesses = useBusinesses();
  const publish = usePublishNow();
  const schedule = useSchedulePost();
  const toast = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ScheduleValues>({ resolver: zodResolver(scheduleSchema), defaultValues: { scheduledAt: '' } });
  const jobDetails = usePublishingJob(selectedJob?.id || '');
  const businessName = (post?: Post) => post?.business?.name || businesses.data?.find((business) => business.id === post?.businessId)?.name || 'Business';
  const matchingJobs = overview.jobs.filter((job) => `${job.post?.topic || ''} ${businessName(job.post)} ${job.status}`.toLowerCase().includes(search.toLowerCase()));
  const scheduledJobs = matchingJobs.filter((job) => job.status === 'SCHEDULED');
  const historyJobs = matchingJobs;

  const publishNow = (post: Post) => {
    const keyId = `social-studio:publish:${post.id}`;
    const key = actionKey(keyId);
    publish.mutate({ postId: post.id, key }, { onSuccess: (job) => { sessionStorage.removeItem(keyId); toast('Simulated publishing job queued'); setSelectedJob(job); }, onError: (error) => toast(`Publish request failed: ${getApiError(error)}. Retry keeps the same request key.`) });
  };
  const retryQueueEnqueue = (job: PublishingJob) => {
    if (!job.idempotencyKey) {
      toast('This job has no stored idempotency key and cannot be safely retried.');
      return;
    }
    const onSuccess = (retriedJob: PublishingJob) => {
      toast(job.scheduledAt ? 'Scheduled publishing job re-enqueued' : 'Publishing job re-enqueued');
      setSelectedJob(retriedJob);
    };
    if (job.scheduledAt) {
      schedule.mutate({ postId: job.postId, input: { scheduledAt: job.scheduledAt }, key: job.idempotencyKey }, { onSuccess, onError: (error) => toast(getApiError(error)) });
    } else {
      publish.mutate({ postId: job.postId, key: job.idempotencyKey }, { onSuccess, onError: (error) => toast(getApiError(error)) });
    }
  };
  const schedulePostNow = (values: ScheduleValues) => {
    if (!schedulePost) return;
    const scheduledAt = new Date(values.scheduledAt).toISOString();
    const keyId = `social-studio:schedule:${schedulePost.id}:${scheduledAt}`;
    const key = actionKey(keyId);
    schedule.mutate({ postId: schedulePost.id, input: { scheduledAt }, key }, { onSuccess: (job) => { sessionStorage.removeItem(keyId); toast('Simulated publishing job scheduled'); setSchedulePost(null); reset(); setSelectedJob(job); }, onError: (error) => toast(`Schedule request failed: ${getApiError(error)}. Retry keeps the same request key.`) });
  };

  return <>
    <PageHeader title="Publishing" detail="Schedule approved content and track simulated delivery across platforms." />
    <div className="publishing-sim-banner"><span className="sim-indicator" /><div><strong>Publishing is simulated</strong><small>The backend uses a mock provider. No content is sent to Facebook or Instagram.</small></div><span className="simulation-tag">MOCK PROVIDER</span></div>
    <div className="publishing-summary"><Summary icon={<Send size={16} />} label="Approved and ready" value={overview.eligible.length} tone="violet" /><Summary icon={<CalendarClock size={16} />} label="Scheduled" value={overview.jobs.filter((job) => job.status === 'SCHEDULED').length} tone="blue" /><Summary icon={<RefreshCw size={16} />} label="In progress" value={overview.jobs.filter((job) => ['QUEUED', 'PROCESSING'].includes(job.status)).length} tone="amber" /><Summary icon={<AlertTriangle size={16} />} label="Failed jobs" value={overview.jobs.filter((job) => job.status === 'FAILED').length} tone="red" /></div>
    <section className="panel publish-ready-panel"><div className="panel-heading"><div><h3>Ready to publish</h3><p>Only approved posts can be scheduled or published.</p></div><span className="ready-count">{overview.eligible.length} approved</span></div>
      {overview.isPending ? <Loader label="Loading approved posts" /> : overview.isError ? <div className="publishing-error"><ErrorMessage error={overview.error} /><Button variant="secondary" onClick={() => void overview.refetch()}>Try again</Button></div> : overview.eligible.length === 0 ? <div className="publishing-inline-empty"><EmptyState title="No approved posts ready" detail="Approve a post first. It will appear here when it's ready to publish." /></div> : <div className="ready-post-list">{overview.eligible.map((post) => <article className="ready-post" key={post.id}><div className="ready-post-brand"><div className="business-logo">{businessName(post).slice(0, 1).toUpperCase()}</div><div><strong>{post.topic}</strong><small>{businessName(post)} · {post.platforms.map((platform) => platform === 'FACEBOOK' ? 'Facebook' : 'Instagram').join(' + ')}</small></div></div><div className="ready-post-caption">{post.caption}</div><div className="ready-post-actions"><Button variant="secondary" onClick={() => { setSchedulePost(post); reset({ scheduledAt: '' }); }}><CalendarClock size={14} /> Schedule</Button><Button onClick={() => publishNow(post)} busy={publish.isPending && publish.variables?.postId === post.id}><Play size={13} /> Publish now</Button></div></article>)}</div>}
    </section>
    <section className="panel publishing-history-panel"><div className="publishing-tabs-bar"><div className="publishing-tabs"><button className={tab === 'scheduled' ? 'active' : ''} onClick={() => setTab('scheduled')}><CalendarClock size={14} /> Scheduled <span>{overview.jobs.filter((job) => job.status === 'SCHEDULED').length}</span></button><button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}><Clock3 size={14} /> Job history</button></div><label className="publishing-search"><Input placeholder="Search jobs" aria-label="Search publishing jobs" value={search} onChange={(event) => setSearch(event.target.value)} /></label></div>
      {overview.isPending ? <Loader label="Loading publishing history" /> : overview.isError ? <div className="publishing-error"><ErrorMessage error={overview.error} /></div> : (tab === 'scheduled' ? scheduledJobs : historyJobs).length === 0 ? <div className="publishing-inline-empty"><EmptyState title={tab === 'scheduled' ? 'No posts scheduled' : 'No publishing activity yet'} detail={tab === 'scheduled' ? 'Choose a future time for an approved post and it will appear here.' : 'Publishing jobs and their per-platform outcomes will appear here.'} /></div> : <div className="job-list">{(tab === 'scheduled' ? scheduledJobs : historyJobs).map((job) => <JobRow key={job.id} job={job} businessName={businessName(job.post)} onClick={() => setSelectedJob(job)} onRetry={() => retryQueueEnqueue(job)} retryBusy={publish.isPending || schedule.isPending} />)}</div>}
    </section>
    {schedulePost && <Modal title="Schedule simulated publishing" onClose={() => setSchedulePost(null)}><form className="schedule-form" noValidate onSubmit={handleSubmit(schedulePostNow)}><div className="schedule-context"><div className="business-logo">{businessName(schedulePost).slice(0, 1).toUpperCase()}</div><div><strong>{schedulePost.topic}</strong><small>{businessName(schedulePost)} · {schedulePost.platforms.map((platform) => platform === 'FACEBOOK' ? 'Facebook' : 'Instagram').join(' + ')}</small></div></div><label>Publish date and time<Input type="datetime-local" min={localMinDate()} {...register('scheduledAt')} />{errors.scheduledAt && <small className="field-error">{errors.scheduledAt.message}</small>}</label><p className="schedule-timezone"><Timer size={13} /> Uses your local time zone. The API receives a UTC timestamp.</p><div className="publishing-warning"><span className="sim-indicator" /><span><strong>Simulated action</strong><small>This schedules a mock publishing job. No social account will receive this post.</small></span></div><div className="form-actions"><Button type="button" variant="secondary" onClick={() => setSchedulePost(null)}>Cancel</Button><Button type="submit" busy={schedule.isPending}><CalendarClock size={14} /> Schedule post</Button></div></form></Modal>}
    {selectedJob && <Modal title="Publishing job details" onClose={() => setSelectedJob(null)}><JobDetails job={jobDetails.data || selectedJob} loading={jobDetails.isPending} error={jobDetails.error} /></Modal>}
  </>;
}

function Summary({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) { return <div className="publishing-summary-card"><span className={`publishing-summary-icon ${tone}`}>{icon}</span><div><small>{label}</small><strong>{value}</strong></div></div>; }

function JobRow({ job, businessName, onClick, onRetry, retryBusy }: { job: PublishingJob; businessName: string; onClick: () => void; onRetry: () => void; retryBusy: boolean }) {
  const retryable = job.status === 'FAILED' && job.errorMessage?.startsWith('Queue enqueue failed:');
  return <div className="job-row" role="button" tabIndex={0} onClick={onClick} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); } }}><span className={`job-status-dot ${job.status.toLowerCase()}`} /><div className="job-row-main"><strong>{job.post?.topic || 'Social post'}</strong><small>{businessName} · Created {formatDateTime(job.createdAt)}</small></div><div className="job-platforms">{job.post?.platforms?.map((platform) => <span className={`platform-pill ${platform.toLowerCase()}`} key={platform}>{platform === 'FACEBOOK' ? <Facebook size={10} /> : <Instagram size={10} />}{platform === 'FACEBOOK' ? 'Facebook' : 'Instagram'}</span>)}</div><span className={`job-state state-${job.status.toLowerCase()}`}>{job.status[0] + job.status.slice(1).toLowerCase()}</span><span className="job-row-time">{job.scheduledAt ? `For ${formatDateTime(job.scheduledAt)}` : formatDateTime(job.completedAt || job.updatedAt)}</span>{retryable ? <button type="button" className="job-retry" disabled={retryBusy} onClick={(event) => { event.stopPropagation(); onRetry(); }}><RefreshCw size={12} /> Retry queue</button> : <span className="job-open">Details →</span>}</div>;
}

function JobDetails({ job, loading, error }: { job: PublishingJob; loading: boolean; error: unknown }) {
  return <div className="job-details"><div className="job-detail-summary"><div><small>JOB ID</small><strong>{job.id}</strong></div><span className={`job-state state-${job.status.toLowerCase()}`}>{job.status}</span></div>{job.errorMessage && <div className="job-error-box"><AlertTriangle size={15} /><span><strong>Job error</strong><small>{job.errorMessage}</small></span></div>}{job.post && <div className="job-detail-content"><small>CONTENT SNAPSHOT</small><strong>{job.post.topic}</strong><p>{job.contentSnapshot?.caption || job.post.caption}</p>{job.contentSnapshot?.hashtags?.length ? <span className="approval-hashtags">{job.contentSnapshot.hashtags.map((tag) => `#${tag}`).join(' ')}</span> : null}</div>}<div className="job-detail-meta"><span>Created<strong>{formatDateTime(job.createdAt)}</strong></span><span>Scheduled<strong>{formatDateTime(job.scheduledAt)}</strong></span><span>Attempts<strong>{job.attempts}</strong></span></div><div className="platform-results-heading"><strong>Platform results</strong><small>Each platform is processed separately by the mock provider.</small></div>{loading ? <Loader label="Loading platform results" /> : error ? <ErrorMessage error={error} /> : !job.platformResults?.length ? <div className="approval-history-empty">Platform results are not available for this job yet.</div> : <div className="platform-results">{job.platformResults.map((result) => <PlatformResultRow result={result} key={result.id} />)}</div>}</div>;
}

function PlatformResultRow({ result }: { result: PlatformResult }) {
  const failed = result.status === 'FAILED';
  return <div className="platform-result-row"><span className={`platform-result-icon ${result.platform.toLowerCase()}`}>{result.platform === 'FACEBOOK' ? <Facebook size={15} /> : <Instagram size={15} />}</span><div className="platform-result-main"><strong>{result.platform === 'FACEBOOK' ? 'Facebook' : 'Instagram'}</strong><small>{result.externalPostId ? `External post ${result.externalPostId}` : `${result.attempts} attempt${result.attempts === 1 ? '' : 's'}`}</small>{failed && result.errorMessage && <p>{result.errorMessage}</p>}</div><span className={`result-status ${result.status.toLowerCase()}`}>{failed ? <X size={12} /> : result.status === 'PUBLISHED' ? <Check size={12} /> : <Clock3 size={12} />}{result.status}</span></div>;
}
