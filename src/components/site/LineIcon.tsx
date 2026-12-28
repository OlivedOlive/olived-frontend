/** The thin line icons of the Home page: the four production figures and the three solutions. */
const LINES = {
  tree: "M12 21v-9M12 17.500l-3-2.500M12 15.500l3-2.500M8 14a4 4 0 0 1-1-7.800 5 5 0 0 1 10 0A4 4 0 0 1 16 14zM7 21h10",
  gauge: "M5.300 18a8.500 8.500 0 1 1 13.400 0zM12 14.500l3.500-4.500M12 14.500h.01M12 4.500v2M4.500 12h2M17.500 12h2",
  drop: "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11zM9 14a3 3 0 0 0 3 3",
  tank: "M5 6c0-1.700 3.100-3 7-3s7 1.300 7 3v11c0 1.700-3.100 3-7 3s-7-1.300-7-3zM5 6c0 1.700 3.100 3 7 3s7-1.300 7-3M5 13c0 1.700 3.100 3 7 3s7-1.300 7-3",
  container: "M3 7h18v10H3zM7 7v10M11 7v10M15 7v10M19 7v10",
  bottle: "M10 3h4v4l2 3v11H8V10l2-3zM8 13h8v5H8z",
  globe: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18",
  terms: "M6 3h8l4 4v14H6zM14 3v4h4M9 11h6M9 14h6M9 17h4",
  label: "M4 4h8l8 8-8 8-8-8zM8 8h.01",
};
export type LineIconName = keyof typeof LINES;

export function LineIcon({ name }: { name: LineIconName }) {
  return (
    <span className="line-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={LINES[name]} />
      </svg>
    </span>
  );
}
