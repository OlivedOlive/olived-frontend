"use client";

import { useEffect, useRef, useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";

type Request = {
  message: string;
  /** The confirm button's text; "Confirm" when left out. */
  confirmLabel?: string;
  /** Red confirm button and a warning icon, for deleting or removing something. */
  danger?: boolean;
  resolve: (ok: boolean) => void;
};

let show: ((request: Request) => void) | null = null;

/**
 * The Studio's own confirmation box, in place of the browser's window.confirm.
 * Resolves true when confirmed, false when cancelled (Cancel, Escape or a click outside).
 */
export function confirmDialog(message: string, options: { confirmLabel?: string; danger?: boolean } = {}): Promise<boolean> {
  return new Promise((resolve) => {
    if (!show) {
      resolve(window.confirm(message));
      return;
    }
    show({ message, ...options, resolve });
  });
}

/** Mounted once in the Studio's root layout; shows the boxes asked for by confirmDialog. */
export function ConfirmHost() {
  const { m } = useStudioI18n();
  const [request, setRequest] = useState<Request | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    show = (next) => setRequest((current) => {
      current?.resolve(false);
      return next;
    });
    return () => { show = null; };
  }, []);

  useEffect(() => {
    const box = dialog.current;
    if (request && box && !box.open) box.showModal();
  }, [request]);

  function close(ok: boolean) {
    request?.resolve(ok);
    setRequest(null);
    if (dialog.current?.open) dialog.current.close();
  }

  if (!request) return null;
  return (
    <dialog ref={dialog} className="studio-confirm" data-danger={request.danger || undefined}
      onCancel={(event) => { event.preventDefault(); close(false); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(false); }}>
      <div className="studio-confirm-body">
        <span className="studio-confirm-icon" aria-hidden="true">
          {request.danger ? (
            <svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" /></svg>
          ) : (
            <svg viewBox="0 0 24 24"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v5M12 16.5v.5" /></svg>
          )}
        </span>
        <p className="studio-confirm-message">{request.message}</p>
      </div>
      <div className="studio-confirm-actions">
        <button type="button" className="btn btn-outline" onClick={() => close(false)} autoFocus>{m.common.cancel}</button>
        <button type="button" className={request.danger ? "btn studio-confirm-danger" : "btn"} onClick={() => close(true)}>
          {request.confirmLabel ?? m.common.confirm}
        </button>
      </div>
    </dialog>
  );
}
