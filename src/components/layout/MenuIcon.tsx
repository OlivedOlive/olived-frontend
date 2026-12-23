/** The line icon of each tool in the menu, by its path in the route tree. A page without one gets a plain arrow. */
const ICONS: Record<string, string> = {
  // Quality
  "/quality/grade-checker": "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8",
  "/quality/certificate-of-analysis": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4",
  "/quality/check-a-lot": "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12.5l2.5 2.5L16 9.5",
  // Bulk
  "/bulk-olive-oil/container-planner": "M3 7h18v10H3zM7 7v10M11 7v10M15 7v10M19 7v10",
  "/solutions/order-planner": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  "/solutions/landed-cost": "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  "/bulk-olive-oil/purchase-specification": "M8 5H6v16h12V5h-2M9 3h6v4H9zM9 12l1 1 2-2M14 12h1M9 17l1 1 2-2M14 17h1",
  "/market-prices": "M4 4v16h16M7 15l4-4 3 3 6-7M16 7h4v4",
  "/global-export/import-duties": "M7 17L17 7M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM15.5 17a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z",
  "/global-export/duty-free-quotas": "M12 3v9h9M20.5 15A9 9 0 1 1 9 3.5M16 3.9A9 9 0 0 1 20.1 8",
  "/global-export/import-to-usa": "M4 15l1.500 4.500h13L20 15zM6 15V9h12v6M12 9V4M12 4l4 2-4 1.500",
  // Private label
  "/private-label/label-design": "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3M13 20h7",
  "/private-label/logo-preview": "M10 3h4v4l2 3v11H8V10l2-3zM8 13h8v5H8z",
  "/private-label/label-checker": "M4 5h.01M4 12h.01M4 19h.01M8 5h12M8 12h12M8 19h5M16 19l1.500 1.500L21 17",
  "/private-label/bottle-at-origin": "M12 4v16M8 20h8M5 7h14M5 7l-2.500 6h5zM19 7l-2.500 6h5z",
  "/private-label/eu-packaging-rules": "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9",
};

export function MenuIcon({ path }: { path: string }) {
  return (
    <span className="nav-tool-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d={ICONS[path] ?? "M5 12h14M13 6l6 6-6 6"} />
      </svg>
    </span>
  );
}
