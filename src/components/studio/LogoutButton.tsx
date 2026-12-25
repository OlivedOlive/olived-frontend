"use client";

import { useState } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { postJson } from "@/lib/studio/post";
import { forgetLabel } from "@/lib/studio/ready-label";

export function LogoutButton() {
  const { m } = useStudioI18n();
  const [busy, setBusy] = useState(false);

  // A full page load, not a client navigation: it drops every page of the old account the browser
  // kept, and nothing tries to reload the current page while the login is gone (that left the next
  // login spinning).
  async function logout() {
    setBusy(true);
    // The next person at this computer must not find the label this one brought from the website.
    await Promise.all([postJson("/auth/logout"), forgetLabel()]);
    window.location.replace("/studio/login");
  }

  return (
    <button type="button" onClick={logout} className="studio-logout" title={m.frame.logout} disabled={busy}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4 4-4M6 12h10" /></svg>
      <span>{m.frame.logout}</span>
    </button>
  );
}
