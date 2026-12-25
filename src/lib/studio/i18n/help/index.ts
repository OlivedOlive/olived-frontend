import type { StudioLocale } from "../config";
import ar from "./ar";
import de from "./de";
import es from "./es";
import it from "./it";
import nl from "./nl";
import pt from "./pt";
import tr from "./tr";
import en, { type HelpMessages } from "./en";
import fr from "./fr";
import ja from "./ja";
import ko from "./ko";
import ru from "./ru";
import zhHans from "./zh-Hans";
import zhHant from "./zh-Hant";

/** The Help page in every Studio language. Server only: the page is a Server Component. */
export const HELP: Record<StudioLocale, HelpMessages> = { en, fr, de, es, it, pt, nl, tr, ar, ja, ru, "zh-Hant": zhHant, "zh-Hans": zhHans, ko };
