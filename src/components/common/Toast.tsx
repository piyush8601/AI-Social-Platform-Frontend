import { createContext, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, X } from 'lucide-react';
type ToastItem = { id: number; message: string }; const Context = createContext<(message: string) => void>(() => {});
export const useToast = () => useContext(Context);
export function ToastProvider({ children }: { children: ReactNode }) { const [items, setItems] = useState<ToastItem[]>([]); const push = (message: string) => { const id = Date.now(); setItems((v) => [...v, { id, message }]); window.setTimeout(() => setItems((v) => v.filter((item) => item.id !== id)), 3200); }; return <Context.Provider value={push}>{children}<div className="toast-stack">{items.map((item) => <div className="toast" key={item.id}><CheckCircle2 size={17} />{item.message}<button onClick={() => setItems((v) => v.filter((x) => x.id !== item.id))}><X size={14} /></button></div>)}</div></Context.Provider>; }
