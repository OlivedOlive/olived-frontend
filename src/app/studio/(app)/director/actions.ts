"use server";

import { revalidateTag } from "next/cache";
import { SITE_PAGES_TAG } from "@/lib/site-pages";
import { getMe } from "@/lib/studio/api";

/** After a page was hidden, closed or shown again: the website's menus, search and sitemap are made anew,
 * in the background: a visitor gets the page as it was once more rather than wait. Closed addresses are refused at once (proxy.ts). */
export async function renewWebsite() {
  if ((await getMe())?.role === "OLIVED_DIRECTOR") revalidateTag(SITE_PAGES_TAG, "max");
}
