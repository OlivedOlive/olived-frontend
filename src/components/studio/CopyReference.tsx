"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { CopyButton } from "@/components/CopyButton";
import { useStudioI18n } from "@/lib/studio/i18n/client";

const subscribe = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};
/** Only a reference, never another text a link could bring. */
const read = () => /^#(OLV-\d{6}-[0-9A-F]{6})$/.exec(window.location.hash)?.[1] ?? "";

/** The reference an email brings after the #, copied at once where the browser allows it, else with the button. */
export function CopyReference() {
  const { m } = useStudioI18n();
  const t = m.work.mine;
  const reference = useSyncExternalStore(subscribe, read, () => "");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (!reference) return;
    navigator.clipboard?.writeText(reference).then(() => setCopied(reference), () => {});
  }, [reference]);

  if (!reference) return <Link href="/studio/orders" className="btn min-h-11 px-5">{m.work.ordersNav}</Link>;
  return (
    <section className="studio-auth-card wk-copy">
      <h1>{t.reference}</h1>
      <p className="wk-ref-code"><span dir="ltr" className="wk-code">{reference}</span></p>
      <p role="status" className={copied === reference ? "studio-auth-ok" : "sr-only"}>{copied === reference ? `✓ ${t.referenceCopied}` : ""}</p>
      <CopyButton text={reference} copy={m.work.copyLink} copied={m.work.copied} className="wk-ref-copy" />
    </section>
  );
}
