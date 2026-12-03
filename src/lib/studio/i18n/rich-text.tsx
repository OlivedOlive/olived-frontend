import Link from "next/link";
import { Fragment, type ReactNode } from "react";

/** **bold**, `code`, [[key]], [text](#anchor or /path): the light markup of the long help texts. */
const TOKEN = /\*\*(.+?)\*\*|`(.+?)`|\[\[(.+?)\]\]|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Draws a translated sentence with its bold words, codes, keys and links. The text is never read as HTML. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(TOKEN)) {
    const index = match.index ?? 0;
    if (index > last) out.push(text.slice(last, index));
    const [, bold, code, key, label, href] = match;
    const k = out.length;
    if (bold !== undefined) out.push(<strong key={k}>{bold}</strong>);
    else if (code !== undefined) out.push(<code key={k} dir="ltr">{code}</code>);
    else if (key !== undefined) out.push(<kbd key={k}>{key}</kbd>);
    else if (href.startsWith("/")) out.push(<Link key={k} className="underline" href={href}>{label}</Link>);
    else out.push(<a key={k} className="underline" href={href}>{label}</a>);
    last = index + match[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <Fragment>{out}</Fragment>;
}
