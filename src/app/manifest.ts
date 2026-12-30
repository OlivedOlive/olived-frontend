import type { MetadataRoute } from "next";

/** What a phone or a computer needs to install OLIVED. It opens on the client space; the proxy adds the language. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "OLIVED",
    short_name: "OLIVED",
    description: "Tunisian olive oil: your requests, your orders and your label designs.",
    start_url: "/my-olived",
    scope: "/",
    display: "standalone",
    background_color: "#f8f6ef",
    theme_color: "#f8f6ef",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "My OLIVED", url: "/studio/orders" },
      { name: "OLIVED Studio", url: "/studio/designs" },
    ],
  };
}
