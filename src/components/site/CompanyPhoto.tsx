import Image, { type StaticImageData } from "next/image";
import millKneadingLine from "@/assets/images/company/mill-kneading-line.webp";
import millTeam from "@/assets/images/company/mill-team.webp";
import harvestArchive from "@/assets/images/site/harvest-archive.webp";

/** How a photo is corrected (site.css): loud blue machines shown calmer, a dark photo lighter, an old print without its paper edge. */
const tone = new Map<StaticImageData, string>([
  [millKneadingLine, "co-calm"],
  [millTeam, "co-bright"],
  [harvestArchive, "co-archive"],
]);

/** A photo of the Company pages: it fills the box the layout gives it, in the one tone they share. */
export function CompanyPhoto({ src, sizes, className = "" }: { src: StaticImageData; sizes: string; className?: string }) {
  return (
    <div className={`co-photo ${tone.get(src) ?? ""} ${className}`}>
      <Image src={src} alt="" fill sizes={sizes} placeholder="blur" />
    </div>
  );
}
