import { useSyncExternalStore } from "react";

const subscribe = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/** The six digits an emailed button brings after the # (olived-backend: withCode); empty without one. */
export const useLinkedCode = () => useSyncExternalStore(subscribe, () => /^#code=(\d{6})$/.exec(window.location.hash)?.[1] ?? "", () => "");

/** What was typed or pasted, digits only: "351 207" works too. */
export const digits = (value: string) => value.replace(/\D/g, "").slice(0, 6);
