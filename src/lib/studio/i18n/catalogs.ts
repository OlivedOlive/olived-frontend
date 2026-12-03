import type { StudioLocale } from "./config";
import ar from "./messages/ar";
import de from "./messages/de";
import en, { type Messages } from "./messages/en";
import fr from "./messages/fr";
import ja from "./messages/ja";
import ko from "./messages/ko";
import ru from "./messages/ru";
import zhHant from "./messages/zh-Hant";

/** Every catalog, for the server. A browser only receives the one of its language (StudioI18nProvider). */
export const CATALOGS: Record<StudioLocale, Messages> = { en, fr, de, ar, ja, ru, "zh-Hant": zhHant, ko };
