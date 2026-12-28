import type { Locale } from "@/i18n/config";

/**
 * What stands under each dot of the export map: the country and, for large countries and Tunisia, the state, province or
 * governorate, with its name in the page's language (Natural Earth, public domain). Loaded when the map comes on screen.
 * grid.json: `rows` holds, for each line of dots, runs of three numbers (first column, how many, place).
 */
const STEP = 2;
const LINE = 1.74;
const x = (row: number, column: number) => (row % 2 ? 1 : 2) + column * STEP;
const y = (row: number) => 1 + row * LINE;

export type Place = { id: number; code: string; state?: string; at: readonly [number, number] };
export type Places = {
  /** The dot nearest to a point of the map, not farther than `reach`. */
  near: (px: number, py: number, reach: number) => Place | null;
  /** The drawing of all the dots of a country, and of the one state. */
  dots: (place: Place) => { country: string; state: string };
  /** Every country once, at the dot nearest to its middle, in a random order: those of a few dots after the others. */
  shuffled: () => Place[];
};

export async function loadPlaces(locale: Locale): Promise<Places> {
  const [grid, names] = await Promise.all([
    import("@/content/map/grid.json").then((m) => m.default as { places: [string, number?][]; rows: number[][] }),
    import(`@/content/map/${locale}.json`).then((m: { default: string[] }) => m.default),
  ]);
  const cells = grid.rows.map((runs) => {
    const line: number[] = [];
    for (let i = 0; i < runs.length; i += 3) for (let c = 0; c < runs[i + 1]!; c++) line[runs[i]! + c] = runs[i + 2]!;
    return line;
  });
  const draw = (wanted: (id: number) => boolean) =>
    cells.map((line, row) => line.map((id, c) => (wanted(id) ? `M${x(row, c)} ${y(row).toFixed(1)}h.1` : "")).join("")).join("");

  return {
    near(px, py, reach) {
      let best: Place | null = null;
      let least = reach;
      const middle = Math.round((py - 1) / LINE);
      const lines = Math.ceil(reach / LINE);
      for (let row = Math.max(0, middle - lines); row <= Math.min(cells.length - 1, middle + lines); row++) {
        cells[row]!.forEach((id, c) => {
          const far = Math.hypot(x(row, c) - px, y(row) - py);
          if (far >= least) return;
          least = far;
          const [code, state] = grid.places[id]!;
          best = { id, code, state: state === undefined ? undefined : names[state], at: [x(row, c), y(row)] };
        });
      }
      return best;
    },
    shuffled() {
      const found = new Map<string, Place[]>();
      cells.forEach((line, row) => line.forEach((id, c) => {
        const code = grid.places[id]![0];
        if (!found.has(code)) found.set(code, []);
        found.get(code)!.push({ id, code, at: [x(row, c), y(row)] });
      }));
      const all = [...found.values()].map((dots) => {
        const [mx, my] = [0, 1].map((axis) => dots.reduce((sum, dot) => sum + dot.at[axis]!, 0) / dots.length) as [number, number];
        const far = ({ at }: Place) => Math.hypot(at[0] - mx, at[1] - my);
        return dots.reduce((best, dot) => (far(dot) < far(best) ? dot : best));
      });
      for (let i = all.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [all[i], all[j]] = [all[j]!, all[i]!];
      }
      const small = ({ code }: Place) => Number(found.get(code)!.length < 4);
      return all.sort((a, b) => small(a) - small(b));
    },
    dots: ({ id, code, state }) => ({ country: draw((other) => grid.places[other]![0] === code), state: state ? draw((other) => other === id) : "" }),
  };
}
