/** Scripts without an A–Z order: the glossary keeps one list there, with no letter groups. */
const NO_LETTERS = new Set(["ar", "ja", "ko", "zh-Hant", "zh-Hans"]);

/** Whether the glossary groups its words by first letter in this language. */
export const glossaryLettered = (locale: string) => !NO_LETTERS.has(locale);

/** The letter group of a glossary word, as the page anchors it (#letter-X); "" when there are no letters. */
export function glossaryLetter(term: string, locale: string) {
  if (!glossaryLettered(locale)) return "";
  const first = term.charAt(0).toLocaleUpperCase(locale);
  return locale === "tr" ? first : first.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}
