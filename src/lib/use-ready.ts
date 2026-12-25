import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * The type of a form's send button: "submit" once React runs the form, a plain button before. On a slow connection the
 * browser would otherwise send the form by itself: the answers are lost and appear in the page's address.
 */
export const useSubmitType = (): "submit" | "button" => useSyncExternalStore(noop, () => "submit", () => "button");
