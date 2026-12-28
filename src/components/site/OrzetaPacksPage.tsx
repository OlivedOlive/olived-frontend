import Image, { type StaticImageData } from "next/image";
import photoPet1l from "@/assets/images/orzeta-pet.webp";
import photoTin5l from "@/assets/images/orzeta-tin.webp";
import packTin250ml from "@/assets/images/site/orzeta-pack-tin-250ml.webp";
import packTin500ml from "@/assets/images/site/orzeta-pack-tin-500ml.webp";
import packTin750ml from "@/assets/images/site/orzeta-pack-tin-750ml.webp";
import packTin1l from "@/assets/images/site/orzeta-pack-tin-1l.webp";
import packTin2l from "@/assets/images/site/orzeta-pack-tin-2l.webp";
import packTin5l from "@/assets/images/site/orzeta-pack-tin-5l.webp";
import packPet1l from "@/assets/images/site/orzeta-pack-pet-1l.webp";
import packPet5l from "@/assets/images/site/orzeta-pack-pet-5l.webp";
import photoPetCap from "@/assets/images/site/orzeta-pet-5l-cap.webp";
import photoPet5l from "@/assets/images/site/orzeta-pet-5l.webp";
import photoTin1l from "@/assets/images/site/orzeta-tin-1l.webp";
import photoTin250 from "@/assets/images/site/orzeta-tin-250ml.webp";
import photoTin2l from "@/assets/images/site/orzeta-tin-2l.webp";
import photoTin750 from "@/assets/images/site/orzeta-tin-750ml.webp";
import { SubPage } from "@/components/site/SubPage";
import { Band, Button } from "@/components/site/ui";
import { OrzetaViewer3D } from "@/components/widgets/OrzetaViewer3D";
import { formatSize } from "@/content/catalog";
import { fill } from "@/content/copy";
import { orzetaPacks, type OrzetaPack, type OrzetaPackPage } from "@/content/orzeta-packs";
import { contactHref, getPageContext } from "@/lib/page-context";
import { routeAt } from "@/lib/routes";
import { routeName } from "@/lib/route-names";

type PackKey = OrzetaPack["key"];

/** The cut-out picture of each model, shown until its 3D view is ready. */
const POSTERS: Record<PackKey, StaticImageData> = {
  "tin-250ml": packTin250ml,
  "tin-500ml": packTin500ml,
  "tin-750ml": packTin750ml,
  "tin-1l": packTin1l,
  "tin-2l": packTin2l,
  "tin-5l": packTin5l,
  "pet-1l": packPet1l,
  "pet-5l": packPet5l,
};

/** The photo wall of each page, in the order of its places on the grid (.pack-wall in site.css). The 500 ml tin has no photo: its 3D picture stands in. */
const PHOTOS: Record<OrzetaPackPage, { key: PackKey; image: StaticImageData }[]> = {
  tins: [
    { key: "tin-5l", image: photoTin5l },
    { key: "tin-250ml", image: photoTin250 },
    { key: "tin-500ml", image: packTin500ml },
    { key: "tin-750ml", image: photoTin750 },
    { key: "tin-1l", image: photoTin1l },
    { key: "tin-2l", image: photoTin2l },
  ],
  pet: [
    { key: "pet-1l", image: photoPet1l },
    { key: "pet-5l", image: photoPet5l },
  ],
};

/** The page of the ORZETA tins or of its PET bottles: every size in 3D, then the photos, which open their size in 3D. */
export async function OrzetaPacksPage({ page }: { page: OrzetaPackPage }) {
  const ctx = await getPageContext();
  const { t, copy, href, locale, names } = ctx;
  const p = t.packaged.packs;
  const path = `/packaged-products/${page}`;
  const other = page === "pet" ? "tins" : "pet";
  const card = t.packaged.formats.cards[page === "pet" ? 1 : 2]!;
  const { name: pageName, description } = routeName(routeAt(path)!, names);
  const title = page === "pet" ? p.petTitle : p.tinsTitle;
  const quote = contactHref(href, { interest: "packaged", format: page === "pet" ? "PET" : "Tin", topic: pageName });
  const packs = orzetaPacks.filter((pack) => pack.page === page);
  const materials = copy.containerPlanner.materials;
  const nameOf = (pack: OrzetaPack) => `${materials[pack.material]} · ${formatSize(pack.ml)}`;
  /** The name in the list: the size stays on one line, and reads "1 L" in Arabic too (left-to-right marks). */
  const titleOf = (pack: OrzetaPack) => {
    const size = formatSize(pack.ml).replace(" ", "\u00a0");
    return `${materials[pack.material]} · ${locale === "ar" ? `\u2066${size}\u2069` : size}`;
  };

  return (
    <SubPage
      path={path}
      ctx={ctx}
      eyebrow={pageName}
      title={title}
      lead={description}
      actions={{
        primary: { href: quote, label: t.packaged.cta.primary },
        secondary: { href: contactHref(href, { interest: "sample" }), label: t.packaged.cta.samples },
      }}
      cta={{ title: t.packaged.cta.title, text: t.packaged.cta.text, primary: { href: quote, label: t.packaged.cta.primary } }}
    >
      <Band id="sizes" n={1} tag={t.packaged.viewer3d.eyebrow} title={p.choose} lead={card.items.join(" · ")}>
        <div className={`pack-3d pack-3d-${page}`} data-rv>
          <OrzetaViewer3D
            labels={{ ...t.packaged.viewer3d.labels, loading: p.loading, error: p.error }}
            items={packs.map((pack) => ({
              key: pack.key,
              signature: pack.signature,
              title: titleOf(pack),
              kicker: `ORZETA ${pack.signature[0]!.toUpperCase()}${pack.signature.slice(1)}`,
              text: p.texts[pack.text],
              alt: `ORZETA ${nameOf(pack)}`,
              poster: POSTERS[pack.key],
              model: `/models/orzeta/${pack.model}.glb`,
            }))}
          />
        </div>
      </Band>

      <Band id="photos" n={2} tone="card" tag={card.kicker} title={p.gallery} side={<Button href={href(`/packaged-products/${other}`)} label={other === "pet" ? p.seePet : p.seeTins} variant="ghost" />}>
        <ul className={`pack-wall pack-wall-${page}`} data-rv>
          {PHOTOS[page].map(({ key, image }) => {
            const pack = packs.find((x) => x.key === key)!;
            const name = nameOf(pack);
            // The two older photos and the 3D picture show one pack alone.
            const alone = image === photoPet1l || image === photoTin5l || image === packTin500ml;
            return (
              <li key={key} className={`pack-shot pack-shot-${key}`}>
                {/* A plain link: the viewer above listens for the address change and shows this pack. */}
                <a href={`#pack-${key}`} aria-label={fill(p.view, { name })}>
                  <Image src={image} alt={alone ? `ORZETA ${name}` : fill(p.alt, { name })} fill sizes="(max-width: 900px) 100vw, 46vw" placeholder="blur" />
                  <span className="pack-chip">
                    <strong>
                      <bdi>{formatSize(pack.ml)}</bdi>
                    </strong>
                    {materials[pack.material]}
                  </span>
                  <span className="pack-turn" aria-hidden="true">
                    ↻ 3D
                  </span>
                </a>
              </li>
            );
          })}
          {page === "pet" && (
            <li className="pack-shot pack-shot-cap">
              <Image src={photoPetCap} alt={p.capAlt} fill sizes="(max-width: 900px) 100vw, 25vw" placeholder="blur" />
              <span className="pack-chip">{p.cap}</span>
            </li>
          )}
        </ul>
      </Band>
    </SubPage>
  );
}
