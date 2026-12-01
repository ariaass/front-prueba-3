import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export default function Dialog({ title, children, onClose, busy = false, wide = false }) {
  const ref = useRef(null),
    titleId = useRef('dialog-' + crypto.randomUUID());
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className={`ferrova-dialog ${wide ? 'dialog-wide' : ''}`}
      ref={ref}
      aria-labelledby={titleId.current}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
    >
      <div className="dialog-heading">
        <h2 id={titleId.current}>{title}</h2>
        <button
          type="button"
          className="btn btn-light icon-button"
          aria-label="Cerrar"
          onClick={onClose}
          disabled={busy}
        >
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
