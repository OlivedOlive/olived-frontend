import { apiUrl } from "./site";

/** What olived-backend answers (modules/price-alerts): done, a field or a link it refuses, or a failure. */
export type AlertResult = "ok" | "refused" | "busy" | "failed";

async function post(path: string, body: object): Promise<AlertResult> {
  try {
    const res = await fetch(`${apiUrl}/api/price-alerts${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return res.ok ? "ok" : res.status === 422 || res.status === 404 ? "refused" : res.status === 429 ? "busy" : "failed";
  } catch {
    return "failed";
  }
}

export type AlertDirection = "any" | "up" | "down";
export const askAlert = (alert: { email: string; locale: string; direction: AlertDirection; percent: number; website: string }) => post("", alert);
export const confirmAlert = (token: string) => post("/confirm", { token });
/** Asks for an email with the link to cancel: only the owner of the address can do it. */
export const askStopLink = (ask: { email: string; locale: string }) => post("/stop-link", ask);
export const stopAlert = (token: string) => post("/stop", { token });
