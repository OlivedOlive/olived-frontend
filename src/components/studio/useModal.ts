"use client";

import { useEffect, useRef } from "react";

/**
 * A window over the page: open while its component is shown. Give `ref` and `onClose` to the `<dialog>`.
 * It must close when the visitor goes to another page: Next keeps the page before in memory, only hidden,
 * and a modal window left open there blocks every click on the new page.
 */
export function useModal(onClosed: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  // React runs effects twice in development: a window that is open again was not closed by the visitor.
  return { ref, onClose: () => { if (!ref.current?.open) onClosed(); } };
}
