import type { Locale } from "@/i18n/config";

const LABEL: Record<Locale, string> = {
  en: "PRIVATE LABEL",
  fr: "MARQUE PRIVÉE",
  de: "EIGENMARKE",
  es: "MARCA PROPIA",
  it: "MARCHIO PRIVATO",
  pt: "MARCA PRÓPRIA",
  nl: "EIGEN MERK",
  tr: "ÖZEL MARKA",
  ar: "علامة خاصة",
  ja: "プライベートブランド",
  ru: "ЧАСТНАЯ МАРКА",
  "zh-Hant": "自有品牌",
  "zh-Hans": "自有品牌",
  ko: "자체 브랜드",
};

const BOTTLE =
  "M-7.2 27 L-7.2 33 C-7.4 41 -21.7 44 -21.7 56 L-21.7 166 Q-21.7 170 -17.7 170 L17.7 170 Q21.7 170 21.7 166 L21.7 56 C21.7 44 7.4 41 7.2 33 L7.2 27 Z";

/**
 * The OLIVED Private Label mark: a 1 L bottle with a blank label next to the wordmark.
 * `id` keeps the gradient ids unique when the mark appears more than once on a page.
 */
export function PrivateLabelMark({ locale, id, title }: { locale: Locale; id: string; title: string }) {
  const g = (name: string) => `${id}-${name}`;
  // Arabic and the East Asian scripts are set without letter spacing, a little larger.
  const isArabic = locale === "ar" || locale === "ja" || locale.startsWith("zh") || locale === "ko";

  return (
    <svg viewBox="0 0 360 200" role="img" aria-label={title} direction="ltr" style={{ display: "block", width: "100%", height: "auto" }}>
      <defs>
        <linearGradient id={g("glass")} x1="0" x2="1">
          <stop offset="0" stopColor="#1C1905" />
          <stop offset="0.16" stopColor="#4A4214" />
          <stop offset="0.34" stopColor="#7C6E28" />
          <stop offset="0.55" stopColor="#5A4F1A" />
          <stop offset="0.85" stopColor="#3A330E" />
          <stop offset="1" stopColor="#151204" />
        </linearGradient>
        <linearGradient id={g("cap")} x1="0" x2="1">
          <stop offset="0" stopColor="#142310" />
          <stop offset="0.3" stopColor="#2E4A22" />
          <stop offset="0.5" stopColor="#3D5E2D" />
          <stop offset="1" stopColor="#11200D" />
        </linearGradient>
        <linearGradient id={g("label")} x1="0" x2="1">
          <stop offset="0" stopColor="#D8CFBA" />
          <stop offset="0.22" stopColor="#F8F3E8" />
          <stop offset="0.7" stopColor="#F1EADB" />
          <stop offset="1" stopColor="#CBC1AA" />
        </linearGradient>
        <clipPath id={g("body")}>
          <path d={BOTTLE} />
        </clipPath>
      </defs>

      <g transform="translate(46,14)">
        <ellipse cx="0" cy="171" rx="25" ry="2.6" fill="#2F3A1F" opacity="0.16" />
        <path d={BOTTLE} fill={`url(#${g("glass")})`} />
        <g clipPath={`url(#${g("body")})`}>
          <path d="M-15.5 60 L-15.5 162" stroke="#FFF6D8" strokeWidth="2.6" strokeLinecap="round" opacity="0.28" />
          <path d="M-4.5 30 C-5 38 -12 44 -16 50" fill="none" stroke="#FFF6D8" strokeWidth="1.4" strokeLinecap="round" opacity="0.3" />
          <path d="M19.5 60 L19.5 162" stroke="#FFF6D8" strokeWidth="0.8" opacity="0.15" />
          <rect x="-22" y="157" width="44" height="13" fill="#2A2406" opacity="0.35" />
        </g>
        <path d="M-8 4 L-8.2 27.5 L8.2 27.5 L8 4 Z" fill={`url(#${g("cap")})`} />
        <rect x="-8.8" y="0" width="17.6" height="5" rx="1.2" fill={`url(#${g("cap")})`} />
        <line x1="-8.6" y1="5" x2="8.6" y2="5" stroke="#000" strokeWidth="0.5" opacity="0.35" />
        <line x1="-8.2" y1="9" x2="8.2" y2="9" stroke="#000" strokeWidth="0.4" opacity="0.25" />
        <line x1="-8.2" y1="24.5" x2="8.2" y2="24.5" stroke="#000" strokeWidth="0.4" opacity="0.25" />
        <rect x="-5.5" y="1" width="1.8" height="26" fill="#FFF" opacity="0.16" />
        <rect x="-21.7" y="64" width="43.4" height="91" fill={`url(#${g("label")})`} />
        <rect x="-18" y="68" width="36.4" height="83" rx="1" fill="none" stroke="#B08D57" strokeWidth="0.8" />
        <line x1="-9" y1="98" x2="9" y2="98" stroke="#B08D57" strokeWidth="1.4" />
        <line x1="-6" y1="104" x2="6" y2="104" stroke="#B08D57" strokeWidth="0.9" />
        <line x1="-7" y1="118" x2="7" y2="118" stroke="#B08D57" strokeWidth="0.6" opacity="0.7" />
        <line x1="-5" y1="122" x2="5" y2="122" stroke="#B08D57" strokeWidth="0.6" opacity="0.7" />
      </g>

      <text x="96" y="104" fill="#2F3A1F" style={{ fontFamily: "var(--font-display)", fontSize: 46, letterSpacing: 7 }}>
        OLIVED
      </text>
      <line x1="98" y1="122" x2="340" y2="122" stroke="#B08D57" strokeWidth="1" />
      <text
        x="99"
        y="148"
        fill="#B08D57"
        style={{ fontFamily: "var(--font-body)", fontSize: isArabic ? 16 : 13, letterSpacing: isArabic ? 0 : 7 }}
      >
        {LABEL[locale]}
      </text>
    </svg>
  );
}
