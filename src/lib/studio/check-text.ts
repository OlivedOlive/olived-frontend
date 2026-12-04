import { fmt } from "./i18n/format";
import type { EditorMessages } from "./i18n/editor/en";
import type { CheckResult, CheckSay } from "./types";

/** A field's name in the reader's language; a market's own field keeps the name the market gives it. */
export const fieldName = (t: EditorMessages, key: string, fallback?: string) => t.fieldLabels[key] ?? fallback ?? key;

/** The name of a check: translated when it is named after a field or is one of the Studio's own checks. */
export function checkName(t: EditorMessages, result: Pick<CheckResult, "label" | "labelKey">, marketLabel?: (key: string) => string | undefined) {
  if (result.labelKey) return t.checklist.names[result.labelKey] ?? fieldName(t, result.labelKey, marketLabel?.(result.labelKey) ?? result.label);
  return t.checklist.names[result.label] ?? result.label;
}

/**
 * The message of a check or a stored issue in the reader's language. The server sends its own wording with
 * an id; a market's custom message has no id and is shown as the market wrote it.
 */
export function checkMessage(
  t: EditorMessages,
  item: { message: string; say?: CheckSay; field?: string },
  name: string,
  marketLabel?: (key: string) => string | undefined,
) {
  const template = item.say && t.checklist.say[item.say.id];
  if (!template) return item.message;
  const values = { ...item.say!.values };
  // A list of field keys becomes their names.
  if (typeof values.fields === "string") values.fields = values.fields.split(",").map((key) => fieldName(t, key, marketLabel?.(key))).join(", ");
  return fmt(template, { label: name, ...values });
}
