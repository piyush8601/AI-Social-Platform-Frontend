import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';
export function EmptyState({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) { return <div className="empty"><span className="empty-icon"><Inbox size={21} /></span><strong>{title}</strong>{detail && <p>{detail}</p>}{action}</div>; }
