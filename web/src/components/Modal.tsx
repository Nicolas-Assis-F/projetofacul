import { ReactNode, useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Modal acessível baseado em <dialog> (fecha com Esc e clique fora). */
export function Modal({ open, title, onClose, children, footer, size = "md" }: {
  open: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: "sm" | "md";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={`modal modal--${size}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
    >
      {open && (
        <div className="modal__panel">
          <header className="modal__head">
            <h2>{title}</h2>
            <button className="btn btn--ghost btn--icon" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
          </header>
          <div className="modal__body">{children}</div>
          {footer && <footer className="modal__foot">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Excluir", busy, onConfirm, onClose }: {
  open: boolean; title: string; message: ReactNode; confirmLabel?: string; busy?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal open={open} title={title} onClose={onClose} size="sm" footer={
      <>
        <button className="btn btn--ghost" onClick={onClose}>Cancelar</button>
        <button className="btn btn--danger" onClick={onConfirm} disabled={busy}>{busy ? "Excluindo..." : confirmLabel}</button>
      </>
    }>
      <p className="muted">{message}</p>
    </Modal>
  );
}
