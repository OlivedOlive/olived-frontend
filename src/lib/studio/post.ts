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

/** Sends a change to the Studio API from the browser. next.config.ts forwards /api/studio to olived-backend. */
export async function postJson<T = unknown>(path: string, body?: unknown): Promise<PostResult<T>> {
  try {
    const res = await fetch(`/api/studio${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data };
    return { ok: false, error: data.error ?? errors.generic, fields: data.fields ?? {}, status: res.status };
  } catch {
    return { ok: false, error: errors.network, fields: {} };
  }
}
