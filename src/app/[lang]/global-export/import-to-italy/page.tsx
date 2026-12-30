import type { Metadata } from "next";
import { ImportGuide } from "@/components/site/ImportGuide";
import { sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-italy";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default function ImportToItalyPage() {
  return <ImportGuide guide="importItaly" path={PATH} />;
}
