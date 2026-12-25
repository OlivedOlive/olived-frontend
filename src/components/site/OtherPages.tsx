import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { PageContext } from "@/lib/page-context";
import type { Route } from "@/lib/routes";
import { tileFor } from "./tile-for";

/** The section's other pages as small cards, a little picture beside the name: one row for up to five, two rows above. */
export function OtherPages({ routes, ctx }: { routes: Route[]; ctx: Pick<PageContext, "names" | "href"> }) {
  const columns = routes.length <= 5 ? Math.max(routes.length, 2) : Math.min(Math.ceil(routes.length / 2), 5);
  return (
    <ul className="ux-others" style={{ "--others": columns } as CSSProperties}>
      {routes.map((route) => {
        const tile = tileFor(route, ctx);
        return (
          <li key={route.path}>
            <Link href={ctx.href(route.path)}>
              <span className={`ux-others-pic ${tile.stage ?? ""}`}>
                {tile.image ? <Image src={tile.image} alt="" fill sizes="120px" /> : tile.visual}
              </span>
              <div className="ux-others-words">
                <h3>{tile.title}</h3>
                {tile.text && <p>{tile.text}</p>}
              </div>
              <i aria-hidden="true">→</i>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
