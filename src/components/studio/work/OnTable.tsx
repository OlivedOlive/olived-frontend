"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useModal } from "@/components/studio/useModal";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, intlLocale } from "@/lib/studio/i18n/format";
import { getPackaging } from "@/lib/studio/label-artwork";
import { postJson } from "@/lib/studio/post";
import type { ArKind } from "@/lib/studio/bottle-ar";
import type { Pack } from "@/lib/studio/bottle-pack";
import type { DesignContent, DesignDetail, DesignShare } from "@/lib/studio/types";

type ProductTemplate = Parameters<typeof getPackaging>[0];

/** What this device can do, once known: undefined while it is being asked. */
function useArKind() {
  const [kind, setKind] = useState<ArKind | undefined>();
  useEffect(() => {
    let live = true;
    void import("@/lib/studio/bottle-ar").then(({ arKind }) => arKind()).catch(() => null).then((found) => { if (live) setKind(found); });
    return () => { live = false; };
  }, []);
  return kind;
}

const onPhone = () => window.matchMedia("(pointer: coarse)").matches;

/**
 * The bottle in the phone's camera, in its real size. The bottle is prepared at the first tap and opened
 * at the second, because a phone only opens its camera straight from a tap. On a phone that cannot do it,
 * it says so; on a computer nothing is shown (`TableDialog` shows a code to scan there).
 */
export function OnTable({ content, template }: { content: DesignContent | (() => Promise<DesignContent>); template: ProductTemplate }) {
  const { locale } = useStudioI18n();
  const k = useEditorText().kit;
  const kind = useArKind();
  const [state, setState] = useState<"idle" | "preparing" | "ready" | "open" | "failed">("idle");
  const [placed, setPlaced] = useState(false);
  const [file, setFile] = useState("");
  const [size, setSize] = useState<{ cm: string; exact: boolean } | null>(null);
  const pack = useRef<Pack | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stop.current?.();
      pack.current?.dispose();
      pack.current = null;
    };
  }, []);
  useEffect(() => () => { if (file) URL.revokeObjectURL(file); }, [file]);

  async function prepare() {
    setState("preparing");
    try {
      const [{ packOf }, { usdzOf }] = await Promise.all([import("@/lib/studio/bottle-pack"), import("@/lib/studio/bottle-ar")]);
      const made = await packOf(typeof content === "function" ? await content() : content, template);
      const address = kind === "quicklook" ? URL.createObjectURL(await usdzOf(made)) : "";
      if (!mounted.current) {
        made.dispose();
        if (address) URL.revokeObjectURL(address);
        return;
      }
      pack.current = made;
      setFile(address);
      setSize({ cm: new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits: 1 }).format(made.height * 100), exact: made.exact });
      setState("ready");
    } catch {
      if (mounted.current) setState("failed");
    }
  }

  async function open() {
    if (!pack.current || !overlay.current) return;
    setPlaced(false);
    setState("open");
    try {
      const { openCamera } = await import("@/lib/studio/bottle-ar");
      stop.current = await openCamera(pack.current, overlay.current, () => setPlaced(true), () => {
        stop.current = null;
        if (mounted.current) setState("ready");
      });
    } catch {
      setState("failed");
    }
  }

  if (kind === undefined) return null;
  if (kind === null) return onPhone() ? <p className="text-sm text-mid">{k.tableNo}</p> : null;
  return (
    <div className="wk-table">
      {state === "idle" || state === "preparing" || state === "failed" ? (
        <button type="button" className="btn" onClick={prepare} disabled={state === "preparing"}>{state === "preparing" ? k.tablePreparing : k.tablePrepare}</button>
      ) : kind === "quicklook" ? (
        // Quick Look needs a picture as the only child of the link.
        // eslint-disable-next-line @next/next/no-img-element
        <a rel="ar" href={file} download="bottle.usdz" className="wk-table-open"><img src="/studio/photos/table-small.webp" alt={k.tableOpen} width={64} height={64} /></a>
      ) : (
        <button type="button" className="btn" onClick={open} disabled={state === "open"}>{k.tableOpen}</button>
      )}
      {state === "ready" && kind === "quicklook" && <strong>{k.tableOpen}</strong>}
      {size && <p className="text-sm text-mid">{fmt(size.exact ? k.tableExact : k.tableAbout, { cm: size.cm })}</p>}
      {state === "failed" && <p role="alert" className="studio-auth-alert">{k.tableFailed}</p>}
      {kind === "webxr" && createPortal(
        <div ref={overlay} className="wk-camera" hidden={state !== "open"}>
          <button type="button" className="btn" onClick={() => stop.current?.()}>{k.tableClose}</button>
          <p role="status">{placed ? k.tablePlaced : k.tableScan}</p>
        </div>, document.body)}
    </div>
  );
}

/** "On your table": the camera on a phone, and on a computer a code that opens the design on the phone. */
export function TableDialog({ designId, template, onClose }: { designId: string; template: ProductTemplate; onClose: () => void }) {
  const { m, locale } = useStudioI18n();
  const k = useEditorText().kit;
  const kind = useArKind();
  const { ref: dialog, onClose: closed } = useModal(onClose);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState<{ svg: string; url: string; until: string } | null>(null);


  /** The design as it is saved now: the editor may have changed it since the page was opened. */
  const latest = async () => {
    const res = await fetch(`/api/studio/designs/${designId}`, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    return ((await res.json()) as { design: DesignDetail }).design.versions[0]!.content;
  };

  /** Uses a link that works for a day more at least, or makes one for a week. */
  async function make() {
    setBusy(true);
    setError("");
    try {
      const known = await fetch(`/api/studio/designs/${designId}/shares`, { cache: "no-store" }).then((res) => (res.ok ? res.json() as Promise<{ shares: DesignShare[] }> : { shares: [] }));
      let share = known.shares.find((one) => new Date(one.expiresAt).getTime() > Date.now() + 86400000);
      if (!share) {
        const result = await postJson<{ share: DesignShare }>(`/designs/${designId}/shares`, { days: 7 });
        if (!result.ok) return setError(result.error);
        share = result.data.share;
      }
      const { default: qrcode } = await import("qrcode-generator");
      const url = `${window.location.origin}/studio/share/${share.token}`;
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      setCode({ svg: qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true }), url, until: share.expiresAt });
    } catch {
      setError(m.common.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <dialog ref={dialog} className="wk-dialog" onClose={closed} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }} aria-labelledby="wk-table-title">
      <div className="wk-dialog-body">
        <div className="wk-dialog-head">
          <h2 id="wk-table-title">{k.tableTitle}</h2>
          <button type="button" className="wk-x" onClick={() => dialog.current?.close()} aria-label={m.work.close}>×</button>
        </div>
        {kind === undefined ? (
          <p className="text-sm text-mid"><span className="studio-spinner" aria-hidden="true" /></p>
        ) : kind || onPhone() ? (
          <OnTable content={latest} template={template} />
        ) : (
          <>
            <p className="text-sm text-mid">{k.tableLead}</p>
            {code ? (
              <div className="wk-qr">
                <div role="img" aria-label={k.tableTitle} dangerouslySetInnerHTML={{ __html: code.svg }} />
                <a href={code.url} target="_blank" rel="noreferrer" dir="ltr">{code.url}</a>
                <p className="text-sm text-mid">{fmt(k.tableLink, { date: new Date(code.until).toLocaleDateString(intlLocale(locale), { day: "numeric", month: "long", year: "numeric" }) })}</p>
              </div>
            ) : (
              <button type="button" className="btn justify-self-start" onClick={make} disabled={busy}>{busy ? m.common.loading : k.tableMake}</button>
            )}
            {error && <p role="alert" className="studio-auth-alert">{error}</p>}
          </>
        )}
      </div>
    </dialog>
  );
}
