import { Check } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
}

export function Toast({ toast }: { toast: ToastMessage | null }) {
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      <span className="toast-icon" aria-hidden="true">
        <Check size={15} strokeWidth={2.8} />
      </span>
      {toast.text}
    </div>
  );
}
