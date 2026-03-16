import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

interface InfoModalProps {
  children: ReactNode;
  eyebrow?: string;
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export function InfoModal({
  children,
  eyebrow,
  isOpen,
  onClose,
  title,
}: InfoModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="info-modal" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
      <button className="info-modal__backdrop" type="button" aria-label="סגירת החלון" onClick={onClose} />
      <div className="info-modal__panel">
        <div className="info-modal__header">
          <div>
            {eyebrow ? <p className="drawer__eyebrow">{eyebrow}</p> : null}
            <h2 id="info-modal-title">{title}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="סגירה" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="info-modal__body">{children}</div>
      </div>
    </div>
  );
}
