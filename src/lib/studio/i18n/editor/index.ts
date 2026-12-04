import type { StudioLocale } from "../config";
import ar from "./ar";
import de from "./de";
import en, { type EditorMessages } from "./en";
import fr from "./fr";
import ja from "./ja";
import ko from "./ko";
import ru from "./ru";
import zhHant from "./zh-Hant";

/** The editor's words in every language, for the server; a page passes one of them to EditorI18nProvider. */
export const EDITOR: Record<StudioLocale, EditorMessages> = { en, fr, de, ar, ja, ru, "zh-Hant": zhHant, ko };
