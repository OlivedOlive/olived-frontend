"use client";

import { useSyncExternalStore } from "react";
import type { SiteCopy } from "@/content/copy";
import { install, installReady, isInstalled, onInstallChange } from "@/lib/install";

/** The install button where the browser has one, and the steps for the others: Apple gives websites no button. */
export function InstallApp({ l }: { l: SiteCopy["topics"]["install"] }) {
  const ready = useSyncExternalStore(onInstallChange, installReady, () => false);
  const installed = useSyncExternalStore(onInstallChange, isInstalled, () => false);
  if (installed) return <p className="install-done" role="status">{l.done}</p>;
  return (
    <div className="install-app">
      <section>
        <h3>{l.otherTitle}</h3>
        <p>{l.other}</p>
        {ready && (
          <button type="button" className="ux-button ux-button-primary" onClick={() => void install()}><span>{l.button}</span></button>
        )}
      </section>
      <section>
        <h3>{l.iphoneTitle}</h3>
        <ol>{l.iphone.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>
    </div>
  );
}
