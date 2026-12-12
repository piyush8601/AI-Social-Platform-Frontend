export const formatDate = (value?: string | null) => 
    value ? 
    new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) 
    : '—';

export const formatDateTime = (value?: string | null) => 
    value ? 
    new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) 
    : '—';

export const splitList = (value: string) => 
    value.split(',').map((x) => x.trim()).filter(Boolean);
