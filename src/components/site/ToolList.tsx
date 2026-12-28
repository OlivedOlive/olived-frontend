import Link from "next/link";
import { getPageContext } from "@/lib/page-context";
import { linkName } from "@/lib/route-names";
import { toolGroups } from "@/lib/site";
import { listedPages } from "@/lib/site-pages";

/** Every calculator, checker and guide of the website, in one list by subject. */
export async function ToolList() {
  const { href, names } = await getPageContext();
  const listed = await listedPages();
  return (
    <div className="tool-list">
      {toolGroups.map((group) => {
        const links = group.links.filter(listed);
        return links.length > 0 && (
          <div key={group.href}>
            <h3>{linkName(group.href, names).name}</h3>
            <ul>
              {links.map((path) => (
                <li key={path}><Link href={href(path)} prefetch={false}>{linkName(path, names).name}</Link></li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
