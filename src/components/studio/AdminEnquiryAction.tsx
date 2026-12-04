"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postJson } from "@/lib/studio/post";

/** Marks a website enquiry answered, or open again. The admin dashboard is in English. */
export function AdminEnquiryAction({ id, handled }: { id: string; handled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setBusy(true);
    setError("");
    const result = await postJson(`/admin/enquiries/${encodeURIComponent(id)}/handled`, { handled: !handled });
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
  }

  return (
    <span className="grid justify-items-end gap-1">
      <button type="button" className={`btn min-h-9 px-3 text-sm ${handled ? "btn-outline" : ""}`} onClick={toggle} disabled={busy}>
        {busy ? "Saving…" : handled ? "Mark as open" : "Mark as answered"}
      </button>
      {error && <span role="alert" className="text-xs text-danger">{error}</span>}
    </span>
  );
}
