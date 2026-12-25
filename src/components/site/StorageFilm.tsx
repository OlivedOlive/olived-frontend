import Image from "next/image";
import tanks from "@/assets/images/storage-film.webp";
import { HeroVideo } from "@/components/site/HeroVideo";
import { filmSources } from "@/content/films";

/** The storage tanks, filmed: the first frame as a photo, and the film once it comes near the screen. */
export function StorageFilm({ labels, sizes, small = false }: { labels: { pause: string; play: string }; sizes: string; small?: boolean }) {
  return (
    <div className="co-photo co-clip">
      <Image src={tanks} alt="" fill sizes={sizes} placeholder="blur" />
      <HeroVideo later sources={filmSources("storage", small)} labels={labels} />
    </div>
  );
}
