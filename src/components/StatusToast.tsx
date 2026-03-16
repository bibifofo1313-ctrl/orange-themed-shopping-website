import { CheckCircle2, X } from "lucide-react";
import { useEffect } from "react";

interface StatusToastProps {
  message: string | null;
  onClose: () => void;
}

export function StatusToast({ message, onClose }: StatusToastProps) {
  useEffect(() => {
    if (!message) {
      return undefined;
    }

    const timeout = window.setTimeout(onClose, 3200);
    return () => window.clearTimeout(timeout);
  }, [message, onClose]);

  if (!message) {
    return null;
  }

  return (
    <div className="status-toast" role="status" aria-live="polite">
      <div className="status-toast__content">
        <CheckCircle2 size={18} />
        <span>{message}</span>
      </div>
      <button className="icon-button" type="button" aria-label="סגירת הודעה" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}
