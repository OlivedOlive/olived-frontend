import type { StudioLocale } from "../config";
import ar from "./ar";
import de from "./de";
import es from "./es";
import it from "./it";
import nl from "./nl";
import pt from "./pt";
import tr from "./tr";
import en, { type EditorMessages } from "./en";
import fr from "./fr";
import ja from "./ja";
import ko from "./ko";
import ru from "./ru";
import zhHans from "./zh-Hans";
import zhHant from "./zh-Hant";

/** The editor's words in every language, for the server; a page passes one of them to EditorI18nProvider. */
export const EDITOR: Record<StudioLocale, EditorMessages> = { en, fr, de, es, it, pt, nl, tr, ar, ja, ru, "zh-Hant": zhHant, "zh-Hans": zhHans, ko };
