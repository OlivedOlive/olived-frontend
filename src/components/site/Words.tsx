/**
 * A text whose every word can have its first letter in an accent colour (English only: ".ux-word" in site.css, with
 * ::first-letter). The words stay whole in the page, so screen readers, search engines and Arabic
 * letter joining are not affected. Japanese and Chinese have no spaces: the phrase's first sign.
 */
export function Words({ children }: { children: string }) {
  return children
    .split(/\s+/)
    .filter(Boolean)
    .map((word, i) => (
      <span key={`${i}-${word}`} className="ux-word">
        {word}
      </span>
    ))
    .flatMap((word, i) => (i ? [" ", word] : [word]));
}
