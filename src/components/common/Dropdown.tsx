import type { SelectHTMLAttributes } from 'react'; import { Select } from './Input';
export function Dropdown(props: SelectHTMLAttributes<HTMLSelectElement>) { return <Select {...props} />; }
