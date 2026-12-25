/** The pages the director hides or closes (Studio › Director › Pages), as the API tells them. */
export type PageStates = {
  /** Out of the menus, the search and the sitemap; the address still opens. */
  hidden: string[];
  /** Closed: the address leads to the section above it. */
  removed: string[];
};

/** A page stands for the pages under it too: closing /quality closes /quality/laboratory. */
export const covers = (list: readonly string[], path: string) => list.some((p) => path === p || path.startsWith(`${p}/`));

/** The nearest page above a closed one that is still open. */
export function openParent(path: string, removed: readonly string[]): string {
  let up = path;
  do up = up.slice(0, up.lastIndexOf("/")) || "/";
  while (up !== "/" && covers(removed, up));
  return up;
}
