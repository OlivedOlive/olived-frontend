const FLAG = "M5 21V4M5 4h12l-2.500 4.500L17 13H5";
/** The line icon of each tool in the menu, by its path in the route tree. A page without one gets a plain arrow. */
const ICONS: Record<string, string> = {
  // Quality
  "/quality/grade-checker": "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8",
  "/quality/certificate-of-analysis": "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4",
  "/quality/check-a-lot": "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12.5l2.5 2.5L16 9.5",
  "/quality/supplier-file": "M3 6h6l2 2h10v11H3zM8 13.500l2.500 2.500 5-5",
  "/quality/mineral-oil-moah": "M12 3s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11zM9.500 14h5",
  "/quality/storage-and-shelf-life": "M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 8v8M17 6h3M17 10h3",
  "/guides/avoid-fake-olive-oil": "M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM12 8v5M12 16.500h.01",
  "/quality/carbon-footprint": "M5 19c0-9 5-14 15-14 0 10-5 14-11 14-2 0-3-1-3-3M5 21c1-5 4-8 9-10",
  // Bulk
  "/solutions/reserve-your-oil": "M6 3h12v18l-6-4-6 4zM9 9l2 2 4-4",
  "/global-export/import-to-china": "M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  "/global-export/import-to-brazil": "M12 21s7-6.500 7-11.500a7 7 0 0 0-14 0C5 14.500 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z",
  // The guides of one series share a small flag.
  "/global-export/import-to-uk": FLAG,
  "/global-export/import-to-canada": FLAG,
  "/global-export/import-to-japan": FLAG,
  "/global-export/import-to-germany": FLAG,
  "/global-export/import-to-saudi-arabia": FLAG,
  "/global-export/import-to-france": FLAG,
  "/global-export/import-to-italy": FLAG,
  "/global-export/import-to-spain": FLAG,
  "/global-export/import-to-netherlands": FLAG,
  "/global-export/import-to-south-korea": FLAG,
  "/global-export/import-to-uae": FLAG,
  "/guides/safe-payment": "M3 7h18v11H3zM3 11h18M7 15h4M15 15h2",
  "/solutions/taste-finder": "M7 4h10l-1 7a4 4 0 0 1-8 0zM12 15v5M9 20h6M7.500 8h9",
  "/bulk-olive-oil/container-planner": "M3 7h18v10H3zM7 7v10M11 7v10M15 7v10M19 7v10",
  "/solutions/order-planner": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4",
  "/global-export/shipping-times": "M4 15h16l-2 5H6zM6 15V9h12v6M12 9V4M9 4h6",
  "/solutions/landed-cost": "M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01",
  "/bulk-olive-oil/purchase-specification": "M8 5H6v16h12V5h-2M9 3h6v4H9zM9 12l1 1 2-2M14 12h1M9 17l1 1 2-2M14 17h1",
  "/market-prices": "M4 4v16h16M7 15l4-4 3 3 6-7M16 7h4v4",
  "/market-report": "M5 4h14v16H5zM8 8h8M8 16v-3M12 16v-5M16 16v-2",
  "/harvest-watch": "M12 21V11M12 11c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2.500-5.500-6-5.500 0 3.500 2.500 5.500 6 5.500z",
  "/solutions/supply-planner": "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01",
  "/global-export/eu-quota-news": "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12h7M7 15h4",
  "/global-export/tunisia-or-spain-for-usa": "M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4",
  "/private-label/white-label-or-private-label": "M8 3h3v4l1 2v12H4V9l4-2zM15 8h2v3l3 2v8h-5M7 13h2",
  "/solutions/shop-price": "M4 4h8l8 8-8 8-8-8zM8 8h.01",
  "/global-export/import-duties": "M7 17L17 7M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM15.5 17a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0z",
  "/global-export/duty-free-quotas": "M12 3v9h9M20.5 15A9 9 0 1 1 9 3.5M16 3.9A9 9 0 0 1 20.1 8",
  "/global-export/import-to-usa": "M4 15l1.500 4.500h13L20 15zM6 15V9h12v6M12 9V4M12 4l4 2-4 1.500",
  "/solutions/compare-offers": "M4 5h6v14H4zM14 5h6v14h-6zM6 9h2M6 12h2M16 9h2M16 12h2M16 15h2",
  "/price-alert": "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  "/price-box": "M4 5h16v14H4zM4 9h16M9 12l-2 2 2 2M15 12l2 2-2 2",
  // Company
  "/my-olived": "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20c1-4 4-6 8-6s7 2 8 6",
  "/maison/team": "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c.5-3.500 3-5 6-5s5.500 1.500 6 5M16 5.500a3 3 0 0 1 0 5.500M17.500 14.500c2 .6 3.200 2 3.500 4.500",
  "/maison/film": "M4 5h16v14H4zM10 9l5 3-5 3z",
  "/tunisian-olive-oil/data": "M5 20V10h3v10M10.500 20V4h3v16M16 20v-7h3v7M3 20h18",
  "/company-presentation": "M3 4h18v12H3zM12 16v4M8 20h8M7 12l3-3 2 2 4-4",
  "/book-a-call": "M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z",
  // Our brands
  "/packaged-products/sales-kit": "M4 6h16v13H4zM4 15l4-4 4 4 3-3 5 5M15 9.500h.01",
  // Private label
  "/tender": "M6 3h8l4 4v14H6zM14 3v4h4M12 18v-7M9 14l3-3 3 3",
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
