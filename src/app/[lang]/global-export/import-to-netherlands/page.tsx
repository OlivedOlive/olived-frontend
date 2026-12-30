import type { Metadata } from "next";
import { ImportGuide } from "@/components/site/ImportGuide";
import { sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-netherlands";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default function ImportToNetherlandsPage() {
  return <ImportGuide guide="importNetherlands" path={PATH} />;
}
