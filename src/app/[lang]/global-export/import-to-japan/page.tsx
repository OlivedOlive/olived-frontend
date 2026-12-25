import type { Metadata } from "next";
import { ImportGuide } from "@/components/site/ImportGuide";
import { sectionPageMetadata } from "@/lib/page-context";

const PATH = "/global-export/import-to-japan";

export async function generateMetadata(): Promise<Metadata> {
  return sectionPageMetadata(PATH);
}

export default function ImportToJapanPage() {
  return <ImportGuide guide="importJapan" path={PATH} />;
}
