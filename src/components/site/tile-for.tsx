import Image from "next/image";
import { signatures } from "@/content/catalog";
import { coverOf } from "@/content/covers";
import type { PageContext } from "@/lib/page-context";
import { routeName } from "@/lib/route-names";
import type { Route } from "@/lib/routes";
import type { Tile } from "./ui";

/** A page as a tile: its name, summary and photo; an ORZETA signature shows its bottle on its stage. */
export function tileFor(route: Route, ctx: Pick<PageContext, "names" | "href">): Tile {
  const { name, description } = routeName(route, ctx.names);
  const base = { href: ctx.href(route.path), title: name, text: description };
  if (route.name.kind === "signature") {
    const key = route.name.key;
    const signature = signatures.find((s) => s.key === key)!;
    return { ...base, stage: `ld-stage-${key}`, visual: <Image src={signature.image} alt="" sizes="120px" className="ux-tile-bottle" /> };
  }
  return { ...base, image: coverOf(route.path) };
}
