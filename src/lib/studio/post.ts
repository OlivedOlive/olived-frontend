export type PostResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fields: Record<string, string>; status?: number };

/** The two errors made here, in the reader's language. StudioI18nProvider sets them. */
const errors = {
  generic: "Something went wrong. Please try again.",
  network: "We could not reach the studio. Check your connection and try again.",
};
export function setPostErrors(generic: string, network: string) {
  errors.generic = generic;
  errors.network = network;
}

/** What a browser still sends after its page is gone: 64 KB in all, so less for each. */
const KEEP_BYTES = 30_000;

/** Sends a change to the Studio API from the browser. next.config.ts forwards /api/studio to olived-backend. */
export async function postJson<T = unknown>(path: string, body?: unknown): Promise<PostResult<T>> {
  try {
    const text = JSON.stringify(body ?? {});
    const res = await fetch(`/api/studio${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: text,
      // Without this, Safari cancels a save when the page is left.
      keepalive: new Blob([text]).size < KEEP_BYTES,
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data };
    return { ok: false, error: data.error ?? errors.generic, fields: data.fields ?? {}, status: res.status };
  } catch {
    return { ok: false, error: errors.network, fields: {} };
  }
}
