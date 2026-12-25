import type { VideoSource } from "@/components/site/HeroVideo";

/**
 * The films of the site (public/videos), made from the originals in src/assets/video: "harvest" opens the home
 * page and the Company page, "film" is the film page (the only one with sound), "storage" the tanks.
 * AV1 first: the same picture at about half the size; H.264 for browsers without it. Phones and small frames
 * get the 720p copies. Browsers keep these files (next.config.ts), so a new film needs a new name.
 */
export function filmSources(name: "harvest" | "film" | "storage", small = false): VideoSource[] {
  const large = "(min-width: 801px)";
  const sound = name === "film" ? ", mp4a.40.2" : "";
  const phone = [
    { src: `/videos/${name}-720-av1.mp4`, type: `video/mp4; codecs="av01.0.05M.08${sound}"` },
    { src: `/videos/${name}-720.mp4`, type: "video/mp4" },
  ];
  if (small) return phone;
  return [
    { src: `/videos/${name}-1080-av1.mp4`, type: `video/mp4; codecs="av01.0.08M.08${sound}"`, media: large },
    { src: `/videos/${name}-1080.mp4`, type: "video/mp4", media: large },
    ...phone,
  ];
}
