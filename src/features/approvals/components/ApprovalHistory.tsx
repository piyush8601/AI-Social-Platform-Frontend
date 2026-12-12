import { Check, Clock3, MessageSquareWarning, X } from 'lucide-react';
import { useApprovalHistory } from '../hooks/useApprovals';
import { ErrorMessage } from '../../../components/common/ErrorMessage';
import { Loader } from '../../../components/common/Loader';
import { formatDateTime } from '../../../utils/format';

export function ApprovalHistory({ postId }: { postId: string }) {
  const history = useApprovalHistory(postId);
  if (history.isPending) return <Loader label="Loading review history" />;
  if (history.isError) return <ErrorMessage error={history.error} />;
  if (!history.data?.length) return <div className="approval-history-empty"><Clock3 size={16} /> No review decisions recorded yet.</div>;
  return <div className="approval-timeline">{history.data.map((entry) => <div className="approval-event" key={entry.id}><div className={`approval-event-icon ${entry.action.toLowerCase()}`}>{entry.action === 'APPROVED' ? <Check size={13} /> : <X size={13} />}</div><div className="approval-event-content"><div><strong>{entry.action === 'APPROVED' ? 'Approved' : 'Changes requested'}</strong><time>{formatDateTime(entry.createdAt)}</time></div>{entry.reason && <p><MessageSquareWarning size={13} />{entry.reason}</p>}</div></div>)}</div>;
}
