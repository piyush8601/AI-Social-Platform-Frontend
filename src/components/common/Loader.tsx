import { LoaderCircle } from 'lucide-react';
export function Loader({ label = 'Loading' }: { label?: string }) { return <div className="loader"><LoaderCircle className="spin" size={20} />{label}…</div>; }
export function Skeleton({ rows = 3 }: { rows?: number }) { return <div className="skeleton-list">{Array.from({ length: rows }, (_, i) => <div className="skeleton" key={i} />)}</div>; }
