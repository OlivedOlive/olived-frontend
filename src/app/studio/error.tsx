"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { useStudioI18n } from "@/lib/studio/i18n/client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const router = useRouter();
  const { m } = useStudioI18n();

  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-md content-center gap-4 px-4">
      <h1 className="text-4xl">{m.error.title}</h1>
      <p className="text-mid">{m.error.text}</p>
      <button type="button" className="btn justify-self-start" onClick={retry}>
        {m.error.retry}
      </button>
      <button type="button" className="btn btn-outline justify-self-start" onClick={() => window.location.reload()}>
        {m.error.reload}
      </button>
    </main>
  );
}
