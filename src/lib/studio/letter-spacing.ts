type Spaced = CanvasRenderingContext2D & { letterSpacing: string };

/** The spacing of the pictures of browsers that do not know `letterSpacing` (many versions of Safari). */
const own = new WeakMap<CanvasRenderingContext2D, number>();
const JOINED = /[\u0590-\u08ff]/;

/** The space between letters for the next texts, in pixels. */
export function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  if ("letterSpacing" in ctx) (ctx as Spaced).letterSpacing = `${px}px`;
  else own.set(ctx, px);
}

/** The width of a text with its letter spacing. */
export function textWidth(ctx: CanvasRenderingContext2D, text: string) {
  return ctx.measureText(text).width + (JOINED.test(text) ? 0 : Array.from(text).length * (own.get(ctx) ?? 0));
}

/** Writes a text with its letter spacing: letter by letter when the browser cannot. Arabic letters stay joined. */
export function drawSpaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, outline = false) {
  const write = (part: string, at: number) => (outline ? ctx.strokeText(part, at, y) : ctx.fillText(part, at, y));
  const px = own.get(ctx) ?? 0;
  if (!px || JOINED.test(text)) return write(text, x);
  const align = ctx.textAlign;
  const start = x - (align === "center" ? textWidth(ctx, text) / 2 : align === "right" ? textWidth(ctx, text) : 0);
  ctx.textAlign = "left";
  let before = "";
  for (const letter of text) {
    // Measured from the start of the text, so pairs of letters keep their own distance.
    write(letter, start + ctx.measureText(before + letter).width - ctx.measureText(letter).width + Array.from(before).length * px);
    before += letter;
  }
  ctx.textAlign = align;
}
