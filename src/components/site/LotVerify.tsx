"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";

/**
 * "Verify a lot": the buyer types the lot number from their documents or label and goes to the
 * contact form with the request written for them. The quality team answers with that lot's harvest
 * year, analysis and certificates; nothing is looked up automatically.
 */
export function LotVerify({ contactHref, topic, label, placeholder, button }: { contactHref: string; topic: string; label: string; placeholder: string; button: string }) {
  const id = useId();
  const router = useRouter();
  const [lot, setLot] = useState("");
  const clean = lot.trim().slice(0, 60);
  const href = `${contactHref}?${new URLSearchParams({ interest: "general", topic: `${topic}: ${clean}` })}#enquiry`;

  return (
    <form
      className="lot-verify"
      onSubmit={(e) => {
        e.preventDefault();
        if (clean) router.push(href);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div>
        <input id={id} className="form-control" dir="ltr" value={lot} onChange={(e) => setLot(e.target.value)} placeholder={placeholder} maxLength={60} autoComplete="off" />
        <button type="submit" className="btn btn-primary" disabled={!clean}>
          {button}
        </button>
      </div>
    </form>
  );
}
