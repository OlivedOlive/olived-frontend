import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * The public site is open to every crawler. OLIVED Studio's workspaces and the API are not for
 * search engines (the Studio's pages also carry noindex); the Studio is presented at
 * /private-label/label-design.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/studio/", "/api/"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
