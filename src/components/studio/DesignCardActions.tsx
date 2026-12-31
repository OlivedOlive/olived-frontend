"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt } from "@/lib/studio/i18n/format";
import { postJson } from "@/lib/studio/post";
import type { DesignStatus, DesignSummary } from "@/lib/studio/types";
import { MarketsDialog } from "./work/MarketsDialog";

/** Designs the client can still delete: the backend refuses the others (sent for review or approved). */
const DELETABLE: DesignStatus[] = ["DRAFT", "CHANGES_REQUESTED"];

/**
 * Copy, Other countries, Compare and Delete on a design card. They sit beside the card's link, not inside it, so a click never
 * opens the design by mistake.
 */
export function DesignCardActions({ design: { id, name, status, market, template }, comparable }: { design: DesignSummary; comparable: boolean }) {
  const { m } = useStudioI18n();
  const t = m.designs;
  const countries = useEditorText().kit.markets;
  const [markets, setMarkets] = useState(false);
  const router = useRouter();
  const [busy, setBusy] = useState<"copy" | "delete" | null>(null);
  const [error, setError] = useState("");

  async function copy() {
    setBusy("copy");
    setError("");
    const result = await postJson<{ design: { id: string } }>(`/designs/${encodeURIComponent(id)}/copy`, {
      name: fmt(t.copyName, { name }).slice(0, 160),
    });
    if (result.ok) {
      router.push(`/studio/designs/${encodeURIComponent(result.data.design.id)}`);
      return;
    }
    setError(result.error);
    setBusy(null);
  }

  async function remove() {
    if (!(await confirmDialog(fmt(t.deleteConfirm, { name }), { confirmLabel: t.delete, danger: true }))) return;
    setBusy("delete");
    setError("");
    const result = await postJson(`/designs/${encodeURIComponent(id)}/delete`);
    if (result.ok) router.refresh();
    else setError(result.error);
    setBusy(null);
  }

  return (
    <div className="studio-project-tools" role="group" aria-label={fmt(t.actions, { name })}>
      <button type="button" data-option="copy" onClick={copy} disabled={busy !== null} title={t.copyTitle}>
        {busy === "copy" ? t.copying : t.copy}
      </button>
      <button type="button" data-option="markets" onClick={() => setMarkets(true)} disabled={busy !== null} aria-haspopup="dialog">{countries}</button>
      {comparable && <Link href={`/studio/designs/compare?a=${encodeURIComponent(id)}`}>{t.compare}</Link>}
      {DELETABLE.includes(status) && (
        <button type="button" data-option="delete" className="is-danger" onClick={remove} disabled={busy !== null} title={t.deleteTitle}>
          {busy === "delete" ? t.deleting : t.delete}
        </button>
      )}
      {error && <p role="alert" className="studio-project-tools-error">{error}</p>}
      {markets && <MarketsDialog designId={id} marketId={market.id} template={template} onClose={() => { setMarkets(false); router.refresh(); }} />}
    </div>
  );
}
