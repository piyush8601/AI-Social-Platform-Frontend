import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';
interface Props extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: 'primary' | 'secondary' | 'danger' | 'ghost'; busy?: boolean; children: ReactNode; }
export function Button({ variant = 'primary', busy, disabled, className = '', children, ...props }: Props) {
  return <button className={`button button-${variant} ${className}`} disabled={disabled || busy} {...props}>{busy && <LoaderCircle size={15} className="spin" />}{children}</button>;
}
