import { getApiError } from '../../services/api';
export function ErrorMessage({ error }: { error: unknown }) { return <div className="error-message" role="alert">{getApiError(error)}</div>; }
