import type { StudioLocale } from "./config";
import ar from "./messages/ar";
import de from "./messages/de";
import es from "./messages/es";
import it from "./messages/it";
import nl from "./messages/nl";
import pt from "./messages/pt";
import tr from "./messages/tr";
import en, { type Messages } from "./messages/en";
import fr from "./messages/fr";
import ja from "./messages/ja";
import ko from "./messages/ko";
import ru from "./messages/ru";
import zhHans from "./messages/zh-Hans";
import zhHant from "./messages/zh-Hant";

/** Every catalog, for the server. A browser only receives the one of its language (StudioI18nProvider). */
export const CATALOGS: Record<StudioLocale, Messages> = { en, fr, de, es, it, pt, nl, tr, ar, ja, ru, "zh-Hant": zhHant, "zh-Hans": zhHans, ko };
