"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { fmt } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";

/** Brings an earlier version back as the newest one, then opens the editor on it. */
export function RestoreButton({ designId, number }: { designId: string; number: number }) {
  const { m } = useStudioI18n();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function restore() {
    if (!(await confirmDialog(fmt(m.work.restoreConfirm, { n: number }), { confirmLabel: m.work.restore }))) return;
    setBusy(true);
    setError("");
    const result = await postJson(`/designs/${designId}/history/${number}/restore`);
    if (!result.ok) {
      setBusy(false);
      return setError(result.error);
    }
    router.push(`/studio/designs/${designId}`);
    router.refresh();
  }

  return (
    <span className="grid gap-1">
      <button type="button" className="btn btn-outline min-h-9 px-3 text-sm" onClick={restore} disabled={busy}>
        {busy ? m.work.restoring : m.work.restore}
      </button>
      {error && <span role="alert" className="studio-auth-error">{error}</span>}
    </span>
  );
}
