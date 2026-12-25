"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { forgetLabel, keptLabel } from "@/lib/studio/ready-label";

/** A label the visitor tried on the website before logging in: the way to save it as a project. */
export function KeptLabel({ userId, text, action, drop }: { userId: string; text: string; action: string; drop: string }) {
  const [name, setName] = useState("");
  useEffect(() => {
    let live = true;
    void keptLabel(userId).then((file) => { if (live && file) setName(file.name); });
    return () => { live = false; };
  }, [userId]);
  if (!name) return null;
  return (
    <div className="ready-kept" role="status">
      <p>{text.replace("{name}", name)}</p>
      <Link className="btn" href="/studio/designs/new?label=ready">{action}</Link>
      <button type="button" className="ready-undo" onClick={() => { void forgetLabel(); setName(""); }}>{drop}</button>
    </div>
  );
}
