import type { Metadata } from "next";
import { OrzetaPacksPage } from "@/components/site/OrzetaPacksPage";
import { sectionPageMetadata } from "@/lib/page-context";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata("/packaged-products/tins");
}

export default function Page() {
  return <OrzetaPacksPage page="tins" />;
}
