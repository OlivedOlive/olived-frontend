import type { StudioLocale } from "../config";
import ar from "./ar";
import de from "./de";
import en, { type HelpMessages } from "./en";
import fr from "./fr";
import ja from "./ja";
import ko from "./ko";
import ru from "./ru";
import zhHant from "./zh-Hant";

/** The Help page in every Studio language. Server only: the page is a Server Component. */
export const HELP: Record<StudioLocale, HelpMessages> = { en, fr, de, ar, ja, ru, "zh-Hant": zhHant, ko };
