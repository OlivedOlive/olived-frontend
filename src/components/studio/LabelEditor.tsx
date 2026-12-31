"use client";

import { confirmDialog } from "@/components/studio/ConfirmDialog";
import { EditorTour, startEditorTour } from "@/components/studio/EditorTour";
import { getPreferences, usePreferences } from "@/lib/studio/preferences";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import oussoulMark from "@/assets/images/studio/oussoul-mark.png";
import { AssetLibrary } from "@/components/studio/AssetLibrary";
import { StyleThumb } from "@/components/studio/StyleThumb";
import { THEME_KINDS } from "@/lib/studio/label-themes";
import { BarcodeHint } from "@/components/studio/BarcodeHint";
import { PlaceholderFill } from "@/components/studio/PlaceholderFill";
import { ColorField } from "@/components/studio/ColorField";
import { defaultBarHeight, MIN_BAR_MM, MODULE_MM, moduleFor, nominalBarHeight, symbolModules } from "@/lib/studio/barcode";
import { FOCUS_FIELD_EVENT, focusText, type FocusFieldDetail } from "@/lib/studio/focus-field";
import { fontFamily, FONTS, loadFonts } from "@/lib/studio/fonts";
import { useStudioI18n } from "@/lib/studio/i18n/client";
import { useEditorText } from "@/lib/studio/i18n/editor-client";
import { fmt, plur } from "@/lib/studio/i18n/format";
import {
  barcodeOf, fitLayout, fitTextToDesign, fixOverlaps, hasWhiteBackground, inkFor, labelSize, layoutProblems, newId, prepare, PT, renderLabel, SAFE_MARGIN, TRANSPARENT, savedLayout, templateLayout, textHeight,
  type LabelElement, type Layout,
} from "@/lib/studio/layout";
import {
  applyColourSet, applyPalette, applyStyle, colourSetsFromLogo, isDecor, LABEL_STYLES, logoColours, palettesFromLogo, photoOf, randomColourSets,
  type ColourSet, type LabelPalette, type LabelStyle, type LogoPaletteKey, type StyleGroup, type StyleRegion, STYLE_REGIONS,
} from "@/lib/studio/label-styles";
import type { DesignContent, Template } from "@/lib/studio/types";

type EditorTemplate = Template & { variant?: { product: { slug: string } } };
type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
type Guide = { axis: "x" | "y"; at: number };
type Gesture =
  | { kind: "move"; id: string; start: { x: number; y: number }; origin: LabelElement; before: Layout }
  | { kind: "resize"; id: string; handle: Handle; start: { x: number; y: number }; origin: LabelElement; before: Layout }
  | { kind: "rotate"; id: string; centre: { x: number; y: number }; origin: LabelElement; before: Layout }
  | { kind: "group"; ids: string[]; start: { x: number; y: number }; before: Layout }
  | { kind: "marquee"; start: { x: number; y: number }; add: string[] };

const BASE_PX_PER_MM = 4;
const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
const HANDLE_POS: Record<Handle, [number, number]> = { nw: [0, 0], n: [.5, 0], ne: [1, 0], e: [1, .5], se: [1, 1], s: [.5, 1], sw: [0, 1], w: [0, .5] };
const CURSOR: Record<Handle, string> = { n: "ns-resize", s: "ns-resize", e: "ew-resize", w: "ew-resize", ne: "nesw-resize", sw: "nesw-resize", nw: "nwse-resize", se: "nwse-resize" };
const textual = (e: LabelElement) => e.type === "text" || e.type === "field";
const round = (value: number, step = .1) => Math.round(value / step) * step;

/** Line icons of the side panel's sections (24 px grid, drawn with the current text colour). */
const svg = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const SECTION_ICONS: Record<Section, ReactNode> = {
  // A cursor on a frame: the selected block.
  block: svg(<><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M4 16v3a1 1 0 0 0 1 1h3" /><path d="M12 12l8 3-3.5 1.5L15 20z" /></>),
  // A capital T with its guide lines.
  text: svg(<><path d="M5 6V5h14v1M12 5v14M9 19h6" /></>),
  // A painter's palette.
  styles: svg(<><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3z" /><circle cx="7.5" cy="11" r="1.2" /><circle cx="10" cy="7" r="1.2" /><circle cx="14.5" cy="7" r="1.2" /><circle cx="17" cy="10.5" r="1.2" /></>),
  // A drop of paint.
  colours: svg(<><path d="M12 3.5s-6 6.4-6 10.5a6 6 0 0 0 12 0c0-4.1-6-10.5-6-10.5z" /><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5" /></>),
  // Three stacked sheets.
  layers: svg(<><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 12.5l9 5 9-5" /><path d="M3 16.5l9 5 9-5" /></>),
};
/**
 * Blocks copied with Ctrl+C. Kept outside the editor, so a block copied on the front can be pasted on
 * the sides (each step opens its own editor).
 */
const clipboard = (() => {
  let items: LabelElement[] = [];
  // Each paste lands a little further down and to the right, so copies do not hide each other.
  let pastes = 0;
  return {
    get: () => items,
    set: (next: LabelElement[]) => { items = next; pastes = 0; },
    nextOffset: () => ++pastes * 3,
  };
})();

/**
 * The pro editor of the unit label. Every block of the label is an element the client can move, resize,
 * rotate and restyle; they can add their own text, logos and shapes. Positions are in millimetres on the
 * real label, with folds, the safety margin and snapping shown while dragging.
 */
/** The sections of the side panel, each opened and closed on its own. */
type Section = "block" | "text" | "styles" | "colours" | "layers";

export function LabelEditor({
  content, template, line, editable, fields, onChange, focus, header, footer, sidebar, market, fieldHelp, issues, reveal, textRule,
}: {
  /** The market's minimum letter height and the texts it applies to: a style never sets them smaller. */
  textRule?: { mm: number; fields: string[] };
  /** Errors and warnings of this step's texts in the market check: the Text section shows them. */
  issues?: { errors: number; warnings: number };
  /** Opened to fix overlapping blocks (sending was refused): the first one is selected and the layers open. */
  reveal?: boolean;
  /** The guide of a field, shown with its text when its block is selected. */
  fieldHelp?: (field: string) => ReactNode;
  /** The market the label is for, for the barcode guide. */
  market?: { code: string; name: string };
  /** Shown above the toolbar, under the toolbar's card, and in the left column when nothing is selected. */
  header?: ReactNode;
  footer?: ReactNode;
  sidebar?: ReactNode;
  /** Design one part of the label: the front, or the two side panels. Without it, the whole label. */
  focus?: "front" | "sides";
  content: DesignContent;
  template: EditorTemplate;
  line: string;
  editable: boolean;
  /** Market and optional fields the client can place on the label. */
  fields: { key: string; label: string }[];
  onChange: (content: DesignContent) => void;
}) {
  const editorText = useEditorText();
  const t = editorText.label;
  const { locale } = useStudioI18n();
  const PANEL_NAMES = t.panelNames;
  const PANEL_LABEL = t.panels;
  const moveTo = (n: number) => fmt(t.moveTo, { panel: t.panelsInSentence[n]! });
  const alignName = { left: t.alignLeft, center: t.alignCenter, right: t.alignRight };
  const size = labelSize(template);
  // An older layout drawn on another label size is scaled to this one.
  const saved = useMemo(() => savedLayout(content, template), [content, template]);
  // Text frames are measured with the real typefaces, so the starting layout waits for them.
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => { void loadFonts().then(() => setFontsReady(true)); }, []);
  const layout = useMemo(() => saved ?? templateLayout(content, template, line), [saved, content, template, line, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps
  // While a gesture runs, the layout lives here; the design only changes when it ends (one undo step).
  const [draft, setDraft] = useState<Layout | null>(null);
  const shown = draft ?? layout;
  const [selected, setSelected] = useState<string | null>(() => {
    if (!reveal) return null;
    const third = size.width / 3;
    const mine = (e: LabelElement) => {
      const panel = Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third)));
      return !focus || (focus === "front" ? panel === 1 : panel !== 1);
    };
    const { overlap } = layoutProblems(layout, size.width);
    return layout.elements.find((e) => overlap.has(e.id) && mine(e))?.id ?? null;
  });
  // The text block being typed into on the label itself (double-click). It stops as soon as another
  // block, or nothing, is selected.
  const [editingState, setEditing] = useState<string | null>(null);
  const editing = editingState && editingState === selected ? editingState : null;
  // The typing box takes the focus once when it opens, not again on every change (the floating toolbar
  // above it has its own inputs).
  const inlineFocused = useRef<string | null>(null);
  useEffect(() => { if (!editing) inlineFocused.current = null; }, [editing]);
  // Several blocks picked with Shift+click or a selection box. It holds while the primary selection is
  // one of them; selecting anything else on its own ends it.
  const [group, setGroup] = useState<string[]>([]);
  const multi = group.length > 1 && selected && group.includes(selected) ? group : [];
  const picked = multi.length ? multi : selected ? [selected] : [];
  const [marquee, setMarquee] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // A short message about the last action (fixing overlaps, a style, copying).
  const [notice, setNotice] = useState(reveal ? t.revealOverlap : "");
  // The tool open next to the icon bar: one at a time, like a designer's app. `seen` is the block that
  // was selected when a tool was picked: selecting another block opens the block's tool by itself.
  // Styles open first on a label not arranged yet, the layers when the editor opens to fix overlaps.
  const [tool, setTool] = useState<{ key: Section | null; seen: string | null }>(() => ({
    key: reveal ? "layers" : !content.artwork?.layout?.unit && focus !== "sides" ? "styles" : "text",
    seen: selected,
  }));
  const [readingLogo, setReadingLogo] = useState(false);
  // Which styles the gallery shows, and the palettes made from the logo once generated.
  const [styleFilter, setStyleFilter] = useState<"all" | StyleGroup | "logo" | "layout">("all");
  const [styleRegion, setStyleRegion] = useState<"all" | StyleRegion>("all");
  const [generated, setGenerated] = useState<{ key: LogoPaletteKey; palette: LabelPalette }[] | null>(null);
  // Multi-colour sets: a seed for the random ones (the same on the server and in the browser), and the logo's.
  const [setSeed, setSetSeed] = useState(1);
  const [logoSets, setLogoSets] = useState<ColourSet[] | null>(null);
  // Each step opens with its panels at a comfortable size, whatever the size of the label.
  const [zoom, setZoom] = useState(1);
  const [guides, setGuides] = useState<Guide[]>([]);
  // The settings give the starting point; the toolbar button changes it for this label only.
  const prefs = usePreferences();
  const [guidesToggle, setGuidesToggle] = useState<boolean | null>(null);
  const showGuides = guidesToggle ?? prefs.guides;
  // "logo": a logo added from the styles, whose colours then go on the label.
  const [library, setLibrary] = useState<"add" | "replace" | "logo" | "photo" | null>(null);
  // The photo of the photo styles: chosen here, or the one already on the label, or the logo.
  const [chosenPhoto, setChosenPhoto] = useState<string | undefined>(undefined);
  const [photoStyle, setPhotoStyle] = useState<LabelStyle | undefined>(undefined);
  /** The right-click menu: where it opened on screen and on the label, and the block it is for. */
  const [menu, setMenu] = useState<{ x: number; y: number; at: { x: number; y: number }; id: string | null } | null>(null);
  const [menuColour, setMenuColour] = useState(false);
  const menuBox = useRef<HTMLDivElement>(null);
  const [undo, setUndo] = useState<Layout[]>([]);
  const [redo, setRedo] = useState<Layout[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  // The whole label opens fitted to the width of the editor, whatever its size.
  const fitted = useRef(false);
  const workspace = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const scale = BASE_PX_PER_MM * zoom;
  // Only the blocks of the panels in focus can be picked; the rest of the label shows for context.
  const third = size.width / 3;
  const inFocus = (e: LabelElement) => {
    if (!focus) return true;
    const panel = Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third)));
    return focus === "front" ? panel === 1 : panel !== 1;
  };
  const panels = focus === "front" ? (["front"] as const) : focus === "sides" ? (["back", "right"] as const) : (["back", "front", "right"] as const);
  /** Panels of this step by position on the label: 0 the left side, 1 the front, 2 the right side. */
  const allowed = focus === "front" ? [1] : focus === "sides" ? [0, 2] : [0, 1, 2];
  const panelAt = (x: number) => Math.min(2, Math.max(0, Math.floor(x / third)));
  // The panel being worked on: new text, fields, logos and shapes are added there.
  const [active, setActive] = useState(focus === "sides" ? 0 : 1);

  /**
   * Keeps an element on the panels of this step. Dropped on another panel, it moves onto the nearest
   * panel of the step, as far inside it as its width allows.
   */
  function settle(e: LabelElement, prefer?: number): LabelElement {
    const centre = e.x + e.w / 2;
    if (allowed.includes(panelAt(centre))) return e;
    const distance = (n: number) => Math.abs((n + .5) * third - centre) - (n === prefer ? 2 : 0);
    const target = allowed.reduce((best, n) => (distance(n) < distance(best) ? n : best), allowed[0]!);
    const left = target * third;
    const x = e.w >= third ? left + third / 2 - e.w / 2 : Math.min(Math.max(e.x, left), left + third - e.w);
    return { ...e, x: Math.round(x * 20) / 20 };
  }
  const settleIn = (layout: Layout, id: string, prefer?: number): Layout => ({ ...layout, elements: layout.elements.map((e) => (e.id === id ? settle(e, prefer) : e)) });
  const element = shown.elements.find((e) => e.id === selected) ?? null;
  const view: Section | null = element && selected !== tool.seen ? "block" : tool.key === "block" && !element ? null : tool.key;
  // On phones the tool opened by default stays hidden until the user picks a tool, so it does not cover the label.
  const [userOpened, setUserOpened] = useState(false);
  /** Opens a tool, or closes it when it is the open one. */
  const chooseTool = (key: Section) => {
    const hiddenOnPhone = !userOpened && window.matchMedia("(max-width: 899px)").matches;
    setUserOpened(true);
    setTool({ key: view === key && !hiddenOnPhone ? null : key, seen: selected });
  };
  const openTool = (key: Section) => {
    setUserOpened(true);
    setTool({ key, seen: key === "block" ? null : selected });
  };
  // A click outside the tools and the label closes the open tool, so the label gets its room back.
  useEffect(() => {
    if (!view) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.isConnected || target.closest(".ws-side, .ws-center, dialog, [role=dialog], [role=listbox], [role=menu]")) return;
      setTool({ key: null, seen: selected });
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [view, selected]);
  // On phones a tool's panel slides up over the lower part of the screen: bring the label to the top so it stays in sight.
  const sheetShown = view !== null && (userOpened || view === "block");
  useEffect(() => {
    if (!sheetShown || !window.matchMedia("(max-width: 899px)").matches) return;
    const box = workspace.current?.getBoundingClientRect();
    if (box && Math.abs(box.top - 8) > 4) window.scrollBy({ top: box.top - 8, behavior: "smooth" });
  }, [sheetShown, view]);
  const stylesOpen = view === "styles";
  // The shapes the chosen style put on the label, for the colour and corner controls in the Styles tool.
  const decorBlocks = layout.elements.filter(isDecor);
  const placed = new Set(shown.elements.filter((e) => e.field).map((e) => e.field!));
  const labelOf = (key: string) => fields.find((f) => f.key === key)?.label ?? key;

  useEffect(() => {
    const element = workspace.current;
    if (!element || fitted.current) return;
    fitted.current = true;
    // The label fills the width it has, less the workspace's padding (smaller on phones).
    const style = getComputedStyle(element);
    const room = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 8;
    const fit = room / (BASE_PX_PER_MM * size.width);
    setZoom(Math.min(4, Math.max(.25, fit >= 1 ? Math.floor(fit * 4) / 4 : Math.floor(fit * 20) / 20)));
  }, [size.width]);

  // The menu closes on a click elsewhere, Escape, scrolling or resizing, and stays inside the window.
  useEffect(() => {
    if (!menu) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event.type === "pointerdown" && menuBox.current?.contains(event.target as Node)) return;
      setMenu(null);
    };
    // Capture phase: the label stops its own clicks from bubbling, so a bubbling listener never heard them.
    window.addEventListener("pointerdown", close, true);
    window.addEventListener("keydown", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("blur", close);
    const box = menuBox.current;
    if (box) {
      const rect = box.getBoundingClientRect();
      if (rect.right > window.innerWidth - 8) box.style.left = `${Math.max(8, window.innerWidth - rect.width - 8)}px`;
      if (rect.bottom > window.innerHeight - 8) box.style.top = `${Math.max(8, window.innerHeight - rect.height - 8)}px`;
      box.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    }
    return () => {
      window.removeEventListener("pointerdown", close, true);
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("blur", close);
    };
  }, [menu, menuColour]);

  /** Up and down arrows move through the menu's buttons. */
  function menuKeys(event: React.KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = [...(menuBox.current?.querySelectorAll<HTMLElement>("button:not(:disabled)") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    items[(index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  }

  function addImageAt(point: { x: number; y: number } | undefined) {
    setImageAt(point);
    setLibrary("add");
  }

  function openMenu(event: React.MouseEvent, id: string | null) {
    event.preventDefault();
    event.stopPropagation();
    if (!editable) return;
    const at = toMm(event);
    if (id) setSelected(id);
    else setSelected(null);
    if (allowed.includes(panelAt(at.x))) setActive(panelAt(at.x));
    setMenuColour(false);
    setMenu({ x: event.clientX, y: event.clientY, at, id });
  }

  // A check asks for a field: select the block that prints it, so its text opens in the side panel with the
  // placeholder selected. A field not on the label opens in the side panel's text list instead.
  useEffect(() => {
    const onFocusField = (event: Event) => {
      const detail = (event as CustomEvent<FocusFieldDetail>).detail;
      const block = shown.elements.find((e) => e.field === detail.field && !e.hidden && inFocus(e))
        ?? shown.elements.find((e) => e.field === detail.field && !e.hidden);
      detail.handled = true;
      setMenu(null);
      if (block) {
        setSelected(block.id);
        openTool("block");
        if (allowed.includes(panelAt(block.x + block.w / 2))) setActive(panelAt(block.x + block.w / 2));
        setTimeout(() => focusText(document.getElementById(`fill-le-${detail.field}`) ?? document.getElementById("le-text")), 60);
      } else {
        setSelected(null);
        setTool({ key: "text", seen: null });
        setTimeout(() => focusText(document.getElementById(`fill-${detail.field}`) ?? document.getElementById(`field-${detail.field}`)), 60);
      }
    };
    window.addEventListener(FOCUS_FIELD_EVENT, onFocusField);
    return () => window.removeEventListener(FOCUS_FIELD_EVENT, onFocusField);
  });

  // Draw the label at screen resolution whenever it changes. The block being typed into is left out:
  // its editor shows the same text in the same place.
  const drawn = useMemo(
    () => (editing ? { ...shown, elements: shown.elements.map((e) => (e.id === editing ? { ...e, hidden: true } : e)) } : shown),
    [shown, editing],
  );
  useEffect(() => {
    let current = true;
    void prepare(drawn).then((loaded) => {
      if (current && canvas.current) renderLabel(canvas.current, content, drawn, size, scale * (window.devicePixelRatio || 1), loaded);
    });
    return () => { current = false; };
  }, [content, drawn, size.width, size.height, scale]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Saves a new layout as one undo step; `base` changes the rest of the design with it (its colours). */
  const commit = useCallback((next: Layout, before: Layout = layout, base: DesignContent = content) => {
    setUndo((list) => [...list.slice(-80), before]);
    setRedo([]);
    onChange({ ...base, artwork: { font: "sans", panels: {}, ...base.artwork, layout: { ...base.artwork?.layout, unit: fitLayout(next, base) } } });
  }, [content, layout, onChange]);

  /** A field's wording is the design's, so every block that prints it changes with it. */
  const setFieldText = (field: string, text: string) => {
    const next = { ...content, fields: { ...content.fields, [field]: text } };
    onChange({ ...next, artwork: { font: "sans", panels: {}, ...next.artwork, layout: { ...next.artwork?.layout, unit: fitLayout(layout, next) } } });
  };
  /** Text, fields and the like can be typed into on the label; barcodes keep their own panel. */
  const inlineEditable = (e: LabelElement) => editable && !e.locked && textual(e) && !barcodeOf(e, content);

  const patch = (id: string, changes: Partial<LabelElement>) =>
    commit(settleIn({ ...layout, elements: layout.elements.map((e) => (e.id === id ? { ...e, ...changes } : e)) }, id));

  function restore(target: Layout | undefined, from: Layout[], to: (update: (list: Layout[]) => Layout[]) => void, back: (update: (list: Layout[]) => Layout[]) => void) {
    if (!target) return;
    back((list) => [...list, layout]);
    to(() => from.slice(0, -1));
    onChange({ ...content, artwork: { font: "sans", panels: {}, ...content.artwork, layout: { ...content.artwork?.layout, unit: target } } });
  }
  const doUndo = () => restore(undo.at(-1), undo, setUndo, setRedo);
  const doRedo = () => restore(redo.at(-1), redo, setRedo, setUndo);

  function add(element: Omit<LabelElement, "id">) {
    const next = { id: newId(), ...element } as LabelElement;
    if (textual(next)) next.h = Math.max(2, textHeight(next, content));
    commit({ ...layout, elements: [...layout.elements, next] });
    pick([next.id]);
  }
  // New blocks start on the front, or on the left side while designing the sides.
  const panelLeft = (allowed.includes(active) ? active : allowed[0]!) * third;
  const frontLeft = panelLeft + third * .12;
  const frontWidth = size.width / 3 * .76;
  const ink = inkFor(content, line);
  type Point = { x: number; y: number };
  /** Where a new block of this width goes: centred on the clicked point, inside its panel, or on the active panel. */
  const placeAt = (w: number, at: Point | undefined, y: number) => {
    if (!at) return { x: frontLeft, y };
    const left = panelAt(at.x) * third;
    return { x: Math.round(Math.min(Math.max(at.x - w / 2, left + 1), left + third - w - 1) * 20) / 20, y: Math.round(Math.max(1, at.y) * 20) / 20 };
  };
  const addText = (at?: Point) => add({ type: "text", name: t.newTextName, text: t.newText, ...placeAt(frontWidth, at, size.height * .45), w: frontWidth, h: 5, font: "roboto-condensed", size: 10, color: ink, align: "center" });
  const addField = (key: string, at?: Point) => add({ type: "field", field: key, name: labelOf(key), ...placeAt(frontWidth, at, size.height * .45), w: frontWidth, h: 5, font: "roboto-condensed", size: 6.5, color: ink, lineHeight: 1.2, ...(key === "nutrition" ? { table: true } : {}) });
  const addShape = (shape: "rect" | "ellipse" | "line", at?: Point) => add({
    type: "shape", shape, name: shape === "rect" ? t.shapeBox : shape === "ellipse" ? t.shapeEllipse : t.shapeLine,
    ...placeAt(frontWidth, at, size.height * .4), w: frontWidth, h: shape === "line" ? 1 : 20,
    ...(shape === "line" ? { stroke: ink, strokeWidth: .3 } : { fill: content.colors.secondary }), radius: 0,
  });
  // A logo chosen from "Add logo here" goes where the menu was opened.
  const [imageAt, setImageAt] = useState<Point | undefined>(undefined);
  function pickImage(url: string, name: string) {
    if (library === "replace" && element) patch(element.id, { src: url, name });
    else if (library === "logo") addLogoAndGenerate(url, name);
    else if (library === "photo") {
      setChosenPhoto(url);
      // A photo style waiting for a photo is applied now; otherwise the photo on the label changes.
      if (photoStyle) applyChosenStyle(photoStyle, url);
      else if (layout.elements.some((e) => e.cover)) commit({ ...layout, elements: layout.elements.map((e) => (e.cover ? { ...e, src: url, name } : e)) });
      setPhotoStyle(undefined);
    }
    else {
      const image = new Image();
      image.onload = () => {
        const w = third * .5;
        const h = image.naturalWidth && image.naturalHeight ? Math.min(size.height * .5, (w * image.naturalHeight) / image.naturalWidth) : w;
        const at = imageAt;
        add({ type: "image", name, src: url, ...(at ? placeAt(w, at, at.y) : { x: panelLeft + third / 2 - w / 2, y: size.height * .15 }), w, h });
        setImageAt(undefined);
      };
      image.onerror = () => add({ type: "image", name, src: url, x: panelLeft + third / 2 - third * .25, y: size.height * .15, w: third * .5, h: third * .5 });
      image.src = url;
    }
    setLibrary(null);
  }

  function remove(id: string) {
    commit({ ...layout, elements: layout.elements.filter((e) => e.id !== id) });
    setSelected(null);
  }
  function duplicate(id: string) {
    const source = layout.elements.find((e) => e.id === id);
    if (!source) return;
    const copy = { ...source, id: newId(), name: fmt(t.copyName, { name: source.name ?? source.type }), x: source.x + 3, y: source.y + 3, locked: false };
    commit({ ...layout, elements: [...layout.elements, copy] });
    setSelected(copy.id);
  }
  function reorder(id: string, to: "up" | "down" | "top" | "bottom") {
    const list = [...layout.elements];
    const index = list.findIndex((e) => e.id === id);
    const [item] = list.splice(index, 1);
    const target = to === "top" ? list.length : to === "bottom" ? 0 : Math.max(0, Math.min(list.length, index + (to === "up" ? 1 : -1)));
    list.splice(target, 0, item!);
    commit({ ...layout, elements: list });
  }
  function alignTo(id: string, where: "left" | "center" | "right" | "top" | "middle" | "bottom") {
    const e = layout.elements.find((item) => item.id === id);
    if (!e) return;
    const third = size.width / 3;
    const panel = Math.min(2, Math.max(0, Math.floor((e.x + e.w / 2) / third)));
    const left = panel * third;
    const margin = third * .07;
    const changes: Partial<LabelElement> =
      where === "left" ? { x: left + margin } : where === "center" ? { x: left + third / 2 - e.w / 2 } : where === "right" ? { x: left + third - margin - e.w }
        : where === "top" ? { y: size.height * .05 } : where === "middle" ? { y: size.height / 2 - e.h / 2 } : { y: size.height * .95 - e.h };
    patch(id, changes);
  }

  // --- Overlaps, styles, several blocks, copy and paste --------------------------------------------

  // Blocks on top of each other (the market check refuses them) or across a fold, on this step's panels.
  const problems = useMemo(() => layoutProblems(shown, size.width), [shown, size.width]);
  const warnOf = (e: LabelElement) => (problems.overlap.has(e.id) ? "overlap" : problems.fold.has(e.id) ? "fold" : undefined);
  const problemCount = shown.elements.filter((e) => inFocus(e) && warnOf(e)).length;
  const overlapCount = shown.elements.filter((e) => inFocus(e) && problems.overlap.has(e.id)).length;

  function spaceOut() {
    const { layout: next, left } = fixOverlaps(layout, content, size, allowed);
    if (next !== layout) commit(next);
    setNotice(left ? plur(locale, t.overlapsLeft, left) : t.overlapsFixed);
  }

  /** The palette's colours become the design's own, so new blocks and the box and case use them too. */
  const withPalette = (palette: LabelPalette): DesignContent => ({ ...content, colors: { primary: palette.background, secondary: palette.ink } });
  function chooseStyle(style: LabelStyle) {
    // A photo style needs a photo: the client picks one first when the label has none.
    if (style.decor?.kind === "photo" && !currentPhoto) { setPhotoStyle(style); setLibrary("photo"); return; }
    applyChosenStyle(style, currentPhoto);
  }
  function applyChosenStyle(style: LabelStyle, photo: string | undefined) {
    // The text then settles inside the design's shapes, at the size the market asks for.
    const base = withPalette(style.palette);
    commit(fitTextToDesign(applyStyle(layout, style, size, photo), base, size, textRule), layout, base);
    setNotice(market && textRule ? fmt(t.styleFitted, { name: style.name, market: market.name }) : fmt(t.styleApplied, { name: style.name }));
  }
  function choosePalette(key: LogoPaletteKey, palette: LabelPalette) {
    commit(applyPalette(layout, palette, size.width), layout, withPalette(palette));
    setNotice(fmt(t.styleApplied, { name: t.logoPalettes[key] }));
  }
  function chooseColourSet(set: ColourSet) {
    commit(applyColourSet(layout, set, size.width), layout, withPalette(set.palette));
    setNotice(t.coloursApplied);
  }
  async function makeLogoSets() {
    if (!logoSrc) { setLibrary("logo"); return; }
    setReadingLogo(true);
    const colours = await logoColours(logoSrc);
    setReadingLogo(false);
    if (!colours) { setNotice(t.logoUnreadable); return; }
    setLogoSets(colourSetsFromLogo(colours));
  }
  /** Every shape the client can colour and round: the design's own and the ones they added. */
  const shapeBlocks = layout.elements.filter((e) => e.type === "shape" && e.shape !== "line" && !e.hidden && (isDecor(e) || inFocus(e)));
  const roundable = (e: LabelElement) => e.shape !== "ellipse" && e.w > 3 && e.h > 3;
  const maxRadius = (e: LabelElement) => Math.min(100, Math.round(Math.min(e.w, e.h > e.w * 2 ? e.w : e.h) / 2));
  /** One corner setting for every shape: 0 is square, 1 is as round as each shape allows. */
  function roundAll(share: number) {
    const ids = new Set(shapeBlocks.filter(roundable).map((e) => e.id));
    commit({ ...layout, elements: layout.elements.map((e) => (ids.has(e.id) ? { ...e, radius: Math.round(maxRadius(e) * share * 2) / 2 } : e)) });
  }
  const roundShare = (() => {
    const list = shapeBlocks.filter(roundable);
    if (!list.length) return 0;
    return Math.min(1, list.reduce((sum, e) => sum + (e.radius ?? 0) / Math.max(1, maxRadius(e)), 0) / list.length);
  })();
  type AddKind = "card" | "pill" | "circle" | "ring" | "band" | "stripe" | "frame" | "wave" | "dots" | "corner";
  /** Adds a decorative shape to the panel being worked on, behind the text, in the design's colours. */
  function addDecor(kind: AddKind) {
    const left = panelLeft;
    const T = third;
    const H = size.height;
    const tint = content.colors.secondary;
    const accent = layout.elements.find((e) => isDecor(e) && e.fill)?.fill ?? tint;
    const base = { type: "shape" as const, shape: "rect" as const, locked: false, radius: 0 };
    const id = () => `shape-${kind}-${Math.random().toString(36).slice(2, 8)}`;
    const name = t.shapeKinds[kind];
    const items: LabelElement[] = [];
    const push = (e: Partial<LabelElement>) => items.push({ ...base, id: id(), name, x: 0, y: 0, w: 1, h: 1, ...e } as LabelElement);
    const r = (v: number) => round(v, .05);
    switch (kind) {
      case "card": push({ x: r(left + 3), y: 3, w: r(T - 6), h: r(H - 6), radius: 4, fill: accent }); break;
      case "pill": push({ x: r(left + 4), y: 4, w: r(T - 8), h: r(H - 8), radius: Math.min(100, r((T - 8) / 2)), fill: accent }); break;
      case "circle": { const d = r(Math.min(T, H) * .6); push({ shape: "ellipse", x: r(left + (T - d) / 2), y: r(H * .12), w: d, h: d, fill: accent }); break; }
      case "ring": { const d = r(Math.min(T, H) * .62); push({ shape: "ellipse", x: r(left + (T - d) / 2), y: r(H * .1), w: d, h: d, stroke: accent, strokeWidth: .8 }); break; }
      case "band": push({ x: r(left), y: r(H * .42), w: r(T), h: r(Math.max(4, H * .1)), fill: accent }); break;
      case "stripe": push({ x: r(left + 2), y: 0, w: 1.2, h: r(H), fill: accent }); break;
      case "frame": push({ x: r(left + 2.5), y: 2.5, w: r(T - 5), h: r(H - 5), radius: 2.5, stroke: accent, strokeWidth: .6 }); break;
      case "wave": push({ shape: "ellipse", x: r(left - T * .2), y: r(H * .82), w: r(T * 1.4), h: r(H * .6), fill: accent }); break;
      case "dots": for (let i = 0; i < 6; i++) push({ shape: "ellipse", x: r(left + 3 + i * ((T - 8) / 5)), y: 1.8, w: 2, h: 2, fill: accent }); break;
      case "corner": {
        const len = r(Math.min(T, H) * .16);
        push({ x: r(left + 2), y: 2, w: len, h: .9, fill: accent });
        push({ x: r(left + 2), y: 2, w: .9, h: len, fill: accent });
        break;
      }
    }
    // Under the text, so the wording stays on top.
    commit({ ...layout, elements: [...items, ...layout.elements] });
    pick(items.map((e) => e.id));
    setNotice(t.shapeAdded);
  }
  const logoSrc = layout.elements.find((e) => e.type === "image" && e.src && !e.hidden && !e.cover)?.src ?? content.artwork?.logo;
  const currentPhoto = chosenPhoto ?? photoOf(layout) ?? logoSrc;
  /** Reads the logo's colours and shows the palettes made from them; nothing changes until one is picked. */
  async function generateFrom(src: string) {
    setReadingLogo(true);
    const colours = await logoColours(src);
    setReadingLogo(false);
    if (!colours) { setNotice(t.logoUnreadable); return; }
    setGenerated(palettesFromLogo(colours));
    setStyleFilter("logo");
    openTool("styles");
    setNotice(t.logoGenerated);
  }
  /** No logo yet: the chosen logo goes at the top of the panel being worked on, then its palettes are made. */
  function addLogoAndGenerate(url: string, name: string) {
    const image = new Image();
    const place = () => {
      const w = third * .5;
      const h = image.naturalWidth && image.naturalHeight ? Math.min(size.height * .35, (w * image.naturalHeight) / image.naturalWidth) : w;
      add({ type: "image", name, src: url, x: round(panelLeft + third / 2 - w / 2, .05), y: round(SAFE_MARGIN + 3, .05), w, h });
      void generateFrom(url);
    };
    image.onload = place;
    image.onerror = place;
    image.src = url;
  }
  /** Palettes from the logo on the label, or, with no logo yet, the library to add one first. */
  function generateFromLogo() {
    if (logoSrc) void generateFrom(logoSrc);
    else setLibrary("logo");
  }

  /** Selects these blocks together; the last one is the one the side panel shows. */
  function pick(ids: string[]) {
    setGroup(ids.length > 1 ? ids : []);
    setSelected(ids.at(-1) ?? null);
  }
  const groupBox = (ids: string[], list: LabelElement[] = shown.elements) => {
    const items = list.filter((e) => ids.includes(e.id));
    if (!items.length) return null;
    const x = Math.min(...items.map((e) => e.x));
    const y = Math.min(...items.map((e) => e.y));
    return { x, y, w: Math.max(...items.map((e) => e.x + e.w)) - x, h: Math.max(...items.map((e) => e.y + e.h)) - y };
  };
  /** Moves the picked blocks by an offset, keeping each on this step's panels. Locked blocks stay. */
  function nudge(ids: string[], dx: number, dy: number) {
    let next: Layout = { ...layout, elements: layout.elements.map((e) => (ids.includes(e.id) && !e.locked ? { ...e, x: round(e.x + dx, .05), y: round(e.y + dy, .05) } : e)) };
    for (const id of ids) next = settleIn(next, id);
    commit(next);
  }
  function removeMany(ids: string[]) {
    commit({ ...layout, elements: layout.elements.filter((e) => !ids.includes(e.id) || e.locked) });
    pick([]);
  }
  /** Lines the picked blocks up with each other: on the edge or centre of the box around them all. */
  function alignGroup(ids: string[], where: "left" | "center" | "right" | "top" | "middle" | "bottom") {
    const box = groupBox(ids, layout.elements);
    if (!box) return;
    let next: Layout = {
      ...layout,
      elements: layout.elements.map((e) => {
        if (!ids.includes(e.id) || e.locked) return e;
        const at = where === "left" ? { x: box.x } : where === "center" ? { x: box.x + box.w / 2 - e.w / 2 } : where === "right" ? { x: box.x + box.w - e.w }
          : where === "top" ? { y: box.y } : where === "middle" ? { y: box.y + box.h / 2 - e.h / 2 } : { y: box.y + box.h - e.h };
        return { ...e, ...Object.fromEntries(Object.entries(at).map(([k, v]) => [k, round(v, .05)])) };
      }),
    };
    for (const id of ids) next = settleIn(next, id);
    commit(next);
  }
  /** Equal space between the picked blocks, top to bottom, keeping the first and the last where they are. */
  function spaceEvenly(ids: string[]) {
    const items = layout.elements.filter((e) => ids.includes(e.id) && !e.locked).sort((a, b) => a.y - b.y);
    if (items.length < 3) return;
    const first = items[0]!;
    const last = items.at(-1)!;
    const room = last.y + last.h - first.y - items.reduce((sum, e) => sum + e.h, 0);
    const gap = room / (items.length - 1);
    const ys = new Map<string, number>();
    let y = first.y;
    for (const e of items) { ys.set(e.id, round(y, .05)); y += e.h + gap; }
    commit({ ...layout, elements: layout.elements.map((e) => (ys.has(e.id) ? { ...e, y: ys.get(e.id)! } : e)) });
  }

  function copy(ids: string[]) {
    const items = layout.elements.filter((e) => ids.includes(e.id));
    if (!items.length) return;
    clipboard.set(items.map((e) => ({ ...e })));
    setNotice(plur(locale, t.copied, items.length));
  }
  /** Pastes the copied blocks: at a point (the right-click menu), or offset from where they were copied. */
  function paste(at?: { x: number; y: number }) {
    const items = clipboard.get();
    if (!items.length || !editable) return;
    const box = groupBox(items.map((e) => e.id), items)!;
    const offset = at ? 0 : clipboard.nextOffset();
    const dx = at ? at.x - box.x : offset;
    const dy = at ? at.y - box.y : offset;
    const copies = items.map((e) => ({ ...e, id: newId(), x: round(e.x + dx, .05), y: round(e.y + dy, .05), locked: false, hidden: false }));
    let next: Layout = { ...layout, elements: [...layout.elements, ...copies] };
    for (const e of copies) next = settleIn(next, e.id, active);
    commit(next);
    pick(copies.map((e) => e.id));
  }

  // --- Pointer gestures -------------------------------------------------------------------------

  const toMm = (event: { clientX: number; clientY: number }) => {
    const box = workspace.current!.querySelector(".le-page")!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
  };

  function snapTargets(id: string) {
    const w = size.width;
    const h = size.height;
    const xs = [0, w, w / 3, (2 * w) / 3, w / 6, w / 2, (5 * w) / 6, SAFE_MARGIN, w - SAFE_MARGIN];
    for (const fold of [w / 3, (2 * w) / 3]) xs.push(fold - SAFE_MARGIN, fold + SAFE_MARGIN);
    const ys = [0, h, h / 2, SAFE_MARGIN, h - SAFE_MARGIN];
    for (const other of shown.elements) {
      if (other.id === id || other.hidden) continue;
      xs.push(other.x, other.x + other.w / 2, other.x + other.w);
      ys.push(other.y, other.y + other.h / 2, other.y + other.h);
    }
    return { xs, ys };
  }

  /** Moves a set of edges by the smallest distance that lines one of them up with a target. */
  function snap(edges: number[], targets: number[], threshold: number) {
    let best: { delta: number; at: number } | null = null;
    for (const edge of edges) for (const target of targets) {
      const delta = target - edge;
      if (Math.abs(delta) <= threshold && (!best || Math.abs(delta) < Math.abs(best.delta))) best = { delta, at: target };
    }
    return best;
  }

  function begin(event: ReactPointerEvent, next: Gesture) {
    if (!editable) return;
    event.stopPropagation();
    event.preventDefault();
    (event.target as Element).setPointerCapture?.(event.pointerId);
    gesture.current = next;
    workspace.current?.focus({ preventScroll: true });
  }

  function onPointerMove(event: ReactPointerEvent) {
    const g = gesture.current;
    if (!g) return;
    const point = toMm(event);
    if (g.kind === "marquee") {
      setMarquee({ x: Math.min(g.start.x, point.x), y: Math.min(g.start.y, point.y), w: Math.abs(point.x - g.start.x), h: Math.abs(point.y - g.start.y) });
      return;
    }
    if (g.kind === "group") {
      let dx = point.x - g.start.x;
      let dy = point.y - g.start.y;
      if (event.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      setDraft({ ...g.before, elements: g.before.elements.map((e) => (g.ids.includes(e.id) && !e.locked ? { ...e, x: round(e.x + dx, .05), y: round(e.y + dy, .05) } : e)) });
      return;
    }
    const o = g.origin;
    let changes: Partial<LabelElement> = {};
    const found: Guide[] = [];
    const threshold = 6 / scale; // six screen pixels
    if (g.kind === "move") {
      let x = o.x + point.x - g.start.x;
      let y = o.y + point.y - g.start.y;
      if (event.shiftKey) { // Constrain to one axis.
        if (Math.abs(point.x - g.start.x) > Math.abs(point.y - g.start.y)) y = o.y; else x = o.x;
      }
      if (!event.altKey && getPreferences().snap) {
        const { xs, ys } = snapTargets(g.id);
        const sx = snap([x, x + o.w / 2, x + o.w], xs, threshold);
        const sy = snap([y, y + o.h / 2, y + o.h], ys, threshold);
        if (sx) { x += sx.delta; found.push({ axis: "x", at: sx.at }); }
        if (sy) { y += sy.delta; found.push({ axis: "y", at: sy.at }); }
      }
      changes = { x: round(x, .05), y: round(y, .05) };
    } else if (g.kind === "resize") {
      const dx = point.x - g.start.x;
      const dy = point.y - g.start.y;
      let { x, y, w, h } = o;
      const hd = g.handle;
      if (hd.includes("e")) w = o.w + dx;
      if (hd.includes("w")) { w = o.w - dx; x = o.x + dx; }
      if (hd.includes("s")) h = o.h + dy;
      if (hd.includes("n")) { h = o.h - dy; y = o.y + dy; }
      const corner = hd.length === 2;
      if (corner && (o.type === "image" || event.shiftKey)) { // Keep the proportions.
        const ratio = Math.max(w / o.w, h / o.h);
        w = o.w * ratio;
        h = o.h * ratio;
        if (hd.includes("w")) x = o.x + o.w - w;
        if (hd.includes("n")) y = o.y + o.h - h;
      }
      if (!event.altKey && !o.rotation && getPreferences().snap) {
        const { xs, ys } = snapTargets(g.id);
        if (hd.includes("e")) { const s = snap([x + w], xs, threshold); if (s) { w += s.delta; found.push({ axis: "x", at: s.at }); } }
        if (hd.includes("w")) { const s = snap([x], xs, threshold); if (s) { x += s.delta; w -= s.delta; found.push({ axis: "x", at: s.at }); } }
        if (!textual(o) && hd.includes("s")) { const s = snap([y + h], ys, threshold); if (s) { h += s.delta; found.push({ axis: "y", at: s.at }); } }
        if (!textual(o) && hd.includes("n")) { const s = snap([y], ys, threshold); if (s) { y += s.delta; h -= s.delta; found.push({ axis: "y", at: s.at }); } }
      }
      w = Math.max(1, w);
      h = Math.max(.5, h);
      changes = { x: round(x, .05), y: round(y, .05), w: round(w, .05) };
      const code = barcodeOf(o, content);
      if (code) {
        // A barcode: the sides set its size (bar width), the top and bottom its bar height.
        const pad = o.padding ?? 0;
        const bar = o.barHeight ?? defaultBarHeight(code, moduleFor(code, o.w - pad * 2));
        const delta = hd.includes("s") ? dy : hd.includes("n") ? -dy : 0;
        if (delta) changes.barHeight = round(Math.min(60, Math.max(MIN_BAR_MM, bar + delta)), .1);
        changes.h = textHeight({ ...o, ...changes } as LabelElement, content);
        if (hd.includes("n")) changes.y = round(o.y + o.h - changes.h, .05);
      } else if (textual(o)) {
        // Text frames take their height from the wording; a corner scales the type with the frame.
        if (corner) changes.size = Math.max(3, round((o.size ?? 9) * (w / o.w), .1));
        changes.h = textHeight({ ...o, ...changes } as LabelElement, content);
        if (hd.includes("n")) changes.y = round(o.y + o.h - changes.h, .05);
      } else {
        changes.h = round(h, .05);
      }
    } else {
      let angle = (Math.atan2(point.y - g.centre.y, point.x - g.centre.x) * 180) / Math.PI + 90;
      if (angle > 180) angle -= 360;
      angle = event.shiftKey ? Math.round(angle / 15) * 15 : Math.round(angle);
      if (!event.shiftKey) for (const right of [-180, -90, 0, 90, 180]) if (Math.abs(angle - right) < 3) angle = right;
      changes = { rotation: angle === -180 ? 180 : angle };
    }
    setGuides(found);
    setDraft({ ...g.before, elements: g.before.elements.map((e) => (e.id === g.id ? { ...e, ...changes } : e)) });
  }

  function onPointerUp() {
    const g = gesture.current;
    gesture.current = null;
    setGuides([]);
    if (g?.kind === "marquee") {
      const box = marquee;
      setMarquee(null);
      // A click without a drag only clears the selection (done when it started).
      if (!box || (box.w < 1 && box.h < 1)) return;
      const inside = shown.elements.filter((e) => !e.hidden && inFocus(e)
        && e.x < box.x + box.w && e.x + e.w > box.x && e.y < box.y + box.h && e.y + e.h > box.y).map((e) => e.id);
      pick([...new Set([...g.add, ...inside])]);
      return;
    }
    if (g?.kind === "group") {
      if (draft) {
        let settled = draft;
        for (const id of g.ids) settled = settleIn(settled, id);
        commit(settled, g.before);
      }
      setDraft(null);
      return;
    }
    if (g && draft) {
      const settled = settleIn(draft, g.id, panelAt(g.origin.x + g.origin.w / 2));
      const moved = settled.elements.find((e) => e.id === g.id);
      if (moved) setActive(panelAt(moved.x + moved.w / 2));
      commit(settled, g.before);
    }
    setDraft(null);
  }

  // --- Keyboard ---------------------------------------------------------------------------------

  function onKeyDown(event: React.KeyboardEvent) {
    if (!editable || (event.target as HTMLElement).closest("input, textarea, select")) return;
    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.key.toLowerCase() === "z") { event.preventDefault(); if (event.shiftKey) doRedo(); else doUndo(); return; }
    if (mod && event.key.toLowerCase() === "y") { event.preventDefault(); doRedo(); return; }
    if (mod && event.key.toLowerCase() === "v") { event.preventDefault(); paste(); return; }
    if (mod && event.key.toLowerCase() === "a") {
      event.preventDefault();
      pick(shown.elements.filter((e) => !e.hidden && inFocus(e)).map((e) => e.id));
      return;
    }
    if (!element) return;
    if (mod && event.key.toLowerCase() === "c") { event.preventDefault(); copy(picked); return; }
    if (mod && event.key.toLowerCase() === "x") { event.preventDefault(); copy(picked); removeMany(picked); return; }
    if (multi.length) {
      if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); removeMany(multi); return; }
      if (event.key === "Escape") { pick([]); return; }
      const step = getPreferences().nudge * (event.shiftKey ? 10 : 1);
      const by = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
      if (by) { event.preventDefault(); nudge(multi, by[0]!, by[1]!); }
      return;
    }
    if (mod && event.key.toLowerCase() === "d") { event.preventDefault(); duplicate(element.id); return; }
    if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); if (!element.locked) remove(element.id); return; }
    if (event.key === "Escape") { setSelected(null); return; }
    const step = getPreferences().nudge * (event.shiftKey ? 10 : 1);
    const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key];
    if (move && !element.locked) {
      event.preventDefault();
      patch(element.id, { x: round(element.x + move[0]!, .05), y: round(element.y + move[1]!, .05) });
    }
  }

  // --- Inspector helpers --------------------------------------------------------------------------

  const num = (label: string, value: number | undefined, onSet: (value: number) => void, opts: { step?: number; min?: number; max?: number; unit?: string } = {}) => (
    <label className="field text-xs">{label}{opts.unit ? ` (${opts.unit})` : ""}
      <input type="number" className="input min-h-9 px-2 text-sm" step={opts.step ?? .1} min={opts.min} max={opts.max}
        value={value === undefined ? "" : Math.round(value * 100) / 100}
        onChange={(e) => { const v = Number(e.target.value); if (e.target.value !== "" && Number.isFinite(v)) onSet(v); }} />
    </label>
  );
  const swatches = [content.colors.primary, content.colors.secondary, ink, ...Object.values(layout.backgrounds ?? {}).filter((c) => c !== TRANSPARENT)];
  /** Colours offered for a logo: its own, black, white and the design's two colours. */
  const logoChoices = (() => {
    const list: { key: string; value?: string; label: string }[] = [
      { key: "original", label: t.logoOriginal },
      { key: "black", value: "#111111", label: t.logoBlack },
      { key: "white", value: "#ffffff", label: t.logoWhite },
    ];
    for (const value of [content.colors.secondary, content.colors.primary]) {
      if (value && !list.some((c) => c.value?.toLowerCase() === value.toLowerCase())) list.push({ key: value, value, label: t.logoBrand });
    }
    return list;
  })();
  /**
   * Puts the logo in one colour. A logo on a white box would become a solid block of colour, so its white
   * background is removed at the same time.
   */
  async function tintLogo(e: LabelElement, tint: string | undefined) {
    const knockout = e.knockout || (tint && e.src ? await hasWhiteBackground(e.src) : false);
    patch(e.id, { tint, knockout: knockout || undefined });
  }
  /** The logo colour buttons: compact on the floating bar, with names in the side panel. */
  const logoTools = (e: LabelElement, compact: boolean) => (
    <div className={compact ? "le-logo-tools is-compact" : "le-logo-tools"} role="group" aria-label={t.logoColour}>
      {!compact && <span className="le-logo-title">{t.logoColour}</span>}
      <div className="le-logo-swatches">
        {logoChoices.map((c) => (
          <button key={c.key} type="button" className="le-logo-swatch" data-original={!c.value || undefined}
            aria-pressed={(e.tint ?? undefined)?.toLowerCase() === c.value?.toLowerCase()} title={c.label} aria-label={c.label}
            onClick={() => void tintLogo(e, c.value)}>
            <span style={c.value ? { background: c.value } : undefined} />
          </button>
        ))}
        <label className="le-logo-swatch le-logo-custom" title={t.logoCustom}>
          <span style={{ background: e.tint && !logoChoices.some((c) => c.value?.toLowerCase() === e.tint!.toLowerCase()) ? e.tint : undefined }} />
          <input type="color" aria-label={t.logoCustom} value={/^#[0-9a-f]{6}$/i.test(e.tint ?? "") ? e.tint : "#1c1a16"}
            onChange={(event) => void tintLogo(e, event.target.value)} />
        </label>
      </div>
      <button type="button" className="le-logo-knockout" aria-pressed={Boolean(e.knockout)} onClick={() => patch(e.id, { knockout: !e.knockout || undefined })}
        title={t.logoKnockout}>
        <span aria-hidden="true">◫</span>{!compact && ` ${t.logoKnockout}`}
      </button>
      {!compact && <p className="le-drawer-lead">{t.logoColourHint}</p>}
    </div>
  );
  /** A clear panel has no colour to show in a colour field. */
  const solid = (c: string | undefined) => (c === TRANSPARENT ? undefined : c);
  const colour = (label: string, value: string | undefined, onSet: (value: string | undefined) => void, clearable = false) => (
    <ColorField label={label} value={value} onChange={onSet} clearable={clearable} swatches={swatches} />
  );

  const mm = (value: number) => fmt(t.mm, { n: (Math.round(value * 10) / 10).toLocaleString(locale === "ar" ? "ar-u-nu-latn" : locale) });
  const xHeightMm = element && textual(element) ? (element.size ?? 9) * PT * .5 : 0;
  const empty = (e: LabelElement) => e.type === "field" && !content.fields[e.field ?? ""]?.trim();
  const unplaced = fields.filter((f) => !placed.has(f.key) && f.key !== "destinationCountry");

  /** A section of the side panel: its header opens and closes it, and turns red or amber when something inside needs fixing. */
  /** A tool's content: shown in the panel next to the icon bar while it is the open tool. */
  const section = (key: Section, title: string, state: "error" | "warning" | undefined, count: number | undefined, body: ReactNode) => {
    if (view !== key) return null;
    const hint = state === "error" ? plur(locale, t.sectionFix, count || 1) : state === "warning" ? plur(locale, t.sectionCheck, count || 1) : fmt(t.sectionHints[key], { n: LABEL_STYLES.length });
    return (
      <div key={key} id={`le-section-${key}`} className="le-panel card" data-state={state} data-key={key} role="region" aria-label={title}
        data-auto={(!userOpened && key !== "block") || undefined}>
        <div className="le-panel-head">
          <span className="le-section-icon" aria-hidden="true">{SECTION_ICONS[key]}</span>
          <span className="le-section-text">
            <span className="le-section-title">{title}</span>
            <span className="le-section-hint">{hint}</span>
          </span>
          <button type="button" className="le-panel-close" onClick={() => setTool({ key: null, seen: selected })} aria-label={t.close} title={t.close}>✕</button>
        </div>
        <div className="le-panel-body">{body}</div>
      </div>
    );
  };
  /** The icon bar: one button per tool, with a red or amber mark when something in it needs attention. */
  const tools: { key: Section; label: string; state?: "error" | "warning"; count?: number; disabled?: boolean }[] = [
    { key: "block", label: t.tabBlock, state: element ? (warnOf(element) === "overlap" ? "error" : warnOf(element) ? "warning" : undefined) : undefined, disabled: !element },
    { key: "text", label: t.tabText, state: issues?.errors ? "error" : issues?.warnings ? "warning" : undefined, count: (issues?.errors || issues?.warnings) || undefined },
    ...(editable ? [{ key: "styles" as const, label: t.styles }] : []),
    { key: "colours", label: t.tabColours },
    { key: "layers", label: t.tabLayers, state: overlapCount ? "error" as const : problemCount ? "warning" as const : undefined, count: problemCount || undefined },
  ];

  /** A small picture of the label in a style: the left side, the front and the right side. */
  const sample = content.fields.brandName?.trim() || "Olive";
  const stylePreview = (shownPalette: LabelPalette, style: LabelStyle) => {
    // Country motifs are too detailed to sketch: the style is drawn on the client's own label.
    if (style.decor && (THEME_KINDS as readonly string[]).includes(style.decor.kind)) {
      return <span className="le-style-card le-style-card-thumb" aria-hidden="true"><StyleThumb style={style} layout={layout} content={content} size={size} photo={currentPhoto} /></span>;
    }
    // A clear label shows the oil through it, as on the label itself.
    const clear = (c: string) => (c === TRANSPARENT ? "repeating-conic-gradient(#dcdcdc 0 25%, #ffffff 0 50%) 0 0 / 8px 8px" : c);
    const palette = { ...shownPalette, background: clear(shownPalette.background), ...(shownPalette.side ? { side: { ...shownPalette.side, background: clear(shownPalette.side.background) } } : {}) };
    const side = palette.side ?? palette;
    const lines = (colour: string) => [80, 62, 72, 50].map((w, n) => <i key={n} style={{ width: `${w}%`, background: colour }} />);
    const decor = style.decor;
    const tones = decor?.tones ?? [];
    const around = decor && decor.outer && ["card", "pill", "arch", "cards", "oval"].includes(decor.kind) ? decor.outer : undefined;
    const sideCard = decor?.kind === "cards" || decor?.kind === "blocks";
    const arrange = style.arrange;
    const align = arrange?.align ?? "center";
    const order = arrange?.order ?? "logoTop";
    const tone = (i: number) => tones.length ? tones[i % tones.length] : palette.accent;
    // Multi-colour decors that run over every panel: drawn on the sides of the small picture too.
    const edges = (offset: number) => decor && (
      decor.kind === "waves" ? [0, 1, 2].map((i) => (
        <i key={i} className="le-deco" style={{ left: `${-30 + i * 6}%`, right: `${-30 + i * 4}%`, top: `${76 + i * 7}%`, height: "60%", borderRadius: "50%", background: tone(i) }} />
      )) : decor.kind === "tricolour" ? [0, 1, 2].map((i) => (
        <span key={i}>
          <i className="le-deco" style={{ left: 0, right: 0, top: `${i * 3.5}%`, height: "3.5%", background: tone(i) }} />
          <i className="le-deco" style={{ left: 0, right: 0, bottom: `${i * 3.5}%`, height: "3.5%", background: tone(i) }} />
        </span>
      )) : decor.kind === "mosaic" || decor.kind === "dots" ? [0, 1, 2, 3].map((i) => (
        <span key={i}>
          <i className="le-deco" style={{ left: `${8 + i * 22}%`, top: "4%", width: "16%", aspectRatio: "1", borderRadius: decor.kind === "dots" ? "50%" : 2, background: tone(i + offset) }} />
          <i className="le-deco" style={{ left: `${8 + i * 22}%`, bottom: "4%", width: "16%", aspectRatio: "1", borderRadius: decor.kind === "dots" ? "50%" : 2, background: tone(i + offset + 2) }} />
        </span>
      )) : decor.kind === "corners" ? [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y], i) => (
        <i key={i} className="le-deco" style={{
          [x ? "right" : "left"]: "7%", [y ? "bottom" : "top"]: "5%", width: "22%", height: "16%",
          [x ? "borderRight" : "borderLeft"]: `2px solid ${tone(i + offset)}`, [y ? "borderBottom" : "borderTop"]: `2px solid ${tone(i + offset)}`,
        }} />
      )) : decor.kind === "header" || decor.kind === "footer" ? (
        <i className="le-deco" style={{ left: 0, right: 0, [decor.kind === "header" ? "top" : "bottom"]: 0, height: "3%", background: tone(0) }} />
      ) : decor.kind === "pinstripes" ? (<>
        <i className="le-deco" style={{ left: 0, right: 0, top: "4%", height: "2.5%", background: tone(0) }} />
        <i className="le-deco" style={{ left: 0, right: 0, bottom: "4%", height: "2.5%", background: tone(0) }} />
      </>) : decor.kind === "frames" ? (
        <i className="le-deco" style={{ inset: "6%", height: "auto", border: `1.5px solid ${tone(0)}`, borderRadius: 4 }} />
      ) : null
    );
    // The style's shapes, drawn behind the words of the small picture.
    const shapes = decor && (
      ["waves", "tricolour", "mosaic", "dots", "corners", "pinstripes"].includes(decor.kind) ? edges(1)
      : decor.kind === "frames" ? (<>
        <i className="le-deco" style={{ inset: "6%", border: `1.5px solid ${tone(0)}`, borderRadius: 4 }} />
        <i className="le-deco" style={{ inset: "10%", border: `1px solid ${tone(1)}`, borderRadius: 3 }} />
      </>) : decor.kind === "sidebar" ? (<>
        <i className="le-deco" style={{ top: 0, bottom: 0, left: 0, width: "9%", background: tone(0) }} />
        {tones[1] && <i className="le-deco" style={{ top: 0, bottom: 0, left: "12%", width: "2%", background: tones[1] }} />}
      </>) : decor.kind === "header" || decor.kind === "footer" ? (<>
        <i className="le-deco" style={{ left: 0, right: 0, [decor.kind === "header" ? "top" : "bottom"]: 0, height: "13%", background: tone(0) }} />
        {tones[1] && <i className="le-deco" style={{ left: 0, right: 0, [decor.kind === "header" ? "top" : "bottom"]: "15%", height: "1.5%", background: tones[1] }} />}
      </>) : decor.kind === "oval" ? (<>
        <i className="le-deco" style={{ inset: "4% 6%", borderRadius: "50%", background: palette.background }} />
        {tones[0] && <i className="le-deco" style={{ inset: "7% 10%", borderRadius: "50%", border: `1px solid ${tones[0]}` }} />}
      </>) : decor.kind === "diamond" ? (<>
        <i className="le-deco" style={{ top: "50%", left: "50%", width: "62%", aspectRatio: "1", transform: "translate(-50%, -50%) rotate(45deg)", border: `1.5px solid ${tone(0)}` }} />
        <i className="le-deco" style={{ top: "50%", left: "50%", width: "50%", aspectRatio: "1", transform: "translate(-50%, -50%) rotate(45deg)", border: `1px solid ${tones[1] ?? tone(0)}` }} />
      </>) : decor.kind === "olives" ? (<>
        <i className="le-deco" style={{ top: "9%", left: "28%", width: "44%", height: "1.5%", background: tones[2] ?? tone(0) }} />
        {[-1, 1].flatMap((dir) => [0, 1, 2].map((i) => (
          <i key={`${dir}${i}`} className="le-deco" style={{ top: i % 2 ? "10%" : "5.5%", left: `${50 + dir * (8 + i * 7) - 5}%`, width: "10%", height: "4%", borderRadius: "50%", transform: `rotate(${dir * (i % 2 ? -25 : 25)}deg)`, background: tone(0) }} />
        )))}
        <i className="le-deco" style={{ top: "10%", left: "44%", width: "5%", height: "6%", borderRadius: "50%", background: tones[1] ?? tone(0) }} />
        <i className="le-deco" style={{ top: "10%", left: "51%", width: "5%", height: "6%", borderRadius: "50%", background: tones[1] ?? tone(0) }} />
      </>)
      : decor.kind === "rainbow" ? (<>
        {tones.slice(0, 5).map((colour, i) => (
          <i key={i} className="le-deco" style={{ top: `${5 + i * 4}%`, bottom: "-40%", left: `${6 + i * 5}%`, right: `${6 + i * 5}%`, borderRadius: 999, background: colour }} />
        ))}
        <i className="le-deco" style={{ top: `${5 + Math.min(tones.length, 5) * 4}%`, bottom: "-40%", left: `${6 + Math.min(tones.length, 5) * 5}%`, right: `${6 + Math.min(tones.length, 5) * 5}%`, borderRadius: 999, background: palette.background }} />
      </>) : decor.kind === "rings" ? tones.slice(0, 5).map((colour, i) => (
        <i key={i} className="le-deco" style={{ bottom: 0, left: `${8 + i * 8}%`, width: `${84 - i * 16}%`, aspectRatio: "2", borderRadius: "999px 999px 0 0", background: colour }} />
      )) : decor.kind === "blocks" ? (
        <i className="le-deco" style={{ inset: "5% 8%", borderRadius: 6, background: palette.background }} />
      ) : decor.kind === "bands" ? (<>
        <i className="le-deco" style={{ top: 0, left: 0, right: 0, height: "7%", background: tones[0] }} />
        <i className="le-deco" style={{ top: "7%", left: 0, right: 0, height: "2.5%", background: tones[1] }} />
        <i className="le-deco" style={{ bottom: "7%", left: 0, right: 0, height: "2.5%", background: tones[1] }} />
        <i className="le-deco" style={{ bottom: 0, left: 0, right: 0, height: "7%", background: tones[0] }} />
      </>) : decor.kind === "stripes" ? tones.slice(0, 3).map((colour, i) => (
        <span key={i}>
          <i className="le-deco" style={{ top: 0, bottom: 0, left: `${3 + i * 6}%`, width: "3.5%", background: colour }} />
          <i className="le-deco" style={{ top: 0, bottom: 0, right: `${3 + i * 6}%`, width: "3.5%", background: colour }} />
        </span>
      )) : decor.kind === "frame" ? (<>
        <i className="le-deco" style={{ inset: "6%", border: `2px solid ${tones[0]}`, borderRadius: 4 }} />
        <i className="le-deco" style={{ inset: "11%", border: `1px solid ${tones[1]}`, borderRadius: 3 }} />
      </>) : decor.kind === "medallion" ? (<>
        <i className="le-deco" style={{ top: "6%", left: "11%", width: "78%", aspectRatio: "1", borderRadius: "50%", background: tones[0] }} />
        <i className="le-deco" style={{ top: "9%", left: "17%", width: "66%", aspectRatio: "1", borderRadius: "50%", border: `1px solid ${tones[1]}` }} />
      </>) : (
        <i className="le-deco" style={{
          top: decor.kind === "arch" ? "7%" : "5%", bottom: decor.kind === "arch" ? "-30%" : "5%", left: "8%", right: "8%",
          borderRadius: decor.kind === "card" || decor.kind === "cards" ? 6 : 999, background: palette.background,
          border: tones[0] ? `1px solid ${tones[0]}` : undefined, outline: tones[0] ? `2px solid ${palette.background}` : undefined,
        }} />
      )
    );
    // Photo styles: the client's photo (or a placeholder) where the style puts it, under a veil of colour.
    const place = decor?.kind === "photo" ? decor.photo ?? "all" : undefined;
    const picture = currentPhoto ? `center / cover no-repeat url("${currentPhoto}")` : "linear-gradient(160deg, #9fb07a, #5f7a3f 55%, #c9b26b)";
    const photoOn = (n: number) => place === "all" || (place === "frontLeft" && n < 2) || (place === "front" && n === 1);
    const photoLayer = (n: number, colour: string) => (<>
      {photoOn(n) && <i className="le-deco" style={{ inset: 0, background: picture }} />}
      {photoOn(n) && <i className="le-deco" style={{ inset: "6% 8%", borderRadius: 4, background: colour, opacity: decor?.veil ?? .88 }} />}
      {place === "strip" && n > 0 && <i className="le-deco" style={{ top: 0, left: 0, right: 0, height: "26%", background: picture }} />}
      {place === "window" && n === 1 && <i className="le-deco" style={{ top: 0, left: 0, right: 0, height: "42%", background: picture }} />}
    </>);
    const sideBox = (colour: string, n: number) => (sideCard
      ? <span className="le-style-side" style={{ background: decor?.kind === "blocks" ? tone(n) : around }}><span className="le-style-side-card" style={{ background: side.background }}>{lines(side.ink)}</span></span>
      : <span className="le-style-side" style={{ background: colour }}>{photoLayer(n, colour)}{edges(n)}{lines(side.ink)}</span>);
    return (
      <span className="le-style-card" aria-hidden="true">
        {sideBox(side.background, 0)}
        <span className="le-style-front" style={{
          background: decor?.kind === "blocks" ? tone(1) : around ?? palette.background, color: palette.ink,
          justifyItems: align === "left" ? "start" : align === "right" ? "end" : "center", textAlign: align,
          paddingInline: decor?.kind === "sidebar" ? ".6rem .3rem" : ".35rem",
          paddingTop: place === "window" ? "1.6rem" : place === "strip" ? "1.1rem" : undefined,
        }}>
          {photoLayer(1, palette.background)}
          {shapes}
          <span className="le-style-brand" style={{
            order: order === "nameTop" ? 2 : order === "logoBottom" ? 4 : 0, fontSize: `${(.82 * (arrange?.logo ?? .64)) / .64}rem`,
            fontFamily: fontFamily(style.heading.font), fontWeight: style.heading.weight, fontStyle: style.heading.italic ? "italic" : "normal",
            letterSpacing: `${style.heading.tracking ?? 0}em`, textTransform: style.heading.uppercase ? "uppercase" : "none",
            ...(style.heading.outline ? { color: "transparent", WebkitTextStroke: `1px ${palette.ink}` } : {}),
          }}>{sample}</span>
          <span className="le-style-rule" style={{ background: palette.accent, order: order === "logoBottom" ? 3 : 1 }} />
          <span style={{ fontFamily: fontFamily(style.title.font), fontWeight: style.title.weight, fontStyle: style.title.italic ? "italic" : "normal", fontSize: ".6rem", order: order === "logoTop" ? 2 : 0 }}>Extra Virgin</span>
          <span style={{ fontFamily: fontFamily(style.accent.font), fontStyle: style.accent.italic ? "italic" : "normal", fontSize: ".55rem", color: palette.accent, order: 5 }}>750 ml</span>
        </span>
        {sideBox(side.background, 2)}
      </span>
    );
  };

  return (
    <section className="le-root" aria-label={t.region}>
      <div className="ws-center card grid content-start gap-3">
      {header}
      <div className="le-toolbar">
        {allowed.length > 1 && (
          <span className="studio-segment rounded-lg border border-line bg-white p-0.5" aria-label={t.addToPanel}>
            <span className="px-2 text-xs font-semibold text-mid">{t.addTo}</span>
            {allowed.map((n) => (
              <button key={n} type="button" aria-pressed={active === n} onClick={() => setActive(n)}>{PANEL_LABEL[n]}</button>
            ))}
          </span>
        )}
        <button type="button" data-option="blocks" className="le-tool" disabled={!editable} onClick={() => addText()}>{t.addText}</button>
        <label className="le-tool" data-option="blocks">{t.addField}
          <select className="max-w-40 bg-transparent text-xs" disabled={!editable} value="" onChange={(e) => e.target.value && addField(e.target.value)}>
            <option value="">{unplaced.length ? plur(locale, t.notOnLabel, unplaced.length) : t.choose}</option>
            {unplaced.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}
            {fields.filter((f) => placed.has(f.key)).map((f) => <option key={f.key} value={f.key}>{fmt(t.again, { name: f.label })}</option>)}
          </select>
        </label>
        <button type="button" data-option="images" className="le-tool" disabled={!editable} onClick={() => setLibrary("add")}>{t.addImage}</button>
        <button type="button" data-option="blocks" className="le-tool" disabled={!editable} onClick={() => addShape("rect")}>{t.box}</button>
        <button type="button" data-option="blocks" className="le-tool" disabled={!editable} onClick={() => addShape("ellipse")}>{t.ellipse}</button>
        <button type="button" data-option="blocks" className="le-tool" disabled={!editable} onClick={() => addShape("line")}>{t.line}</button>
        <span className="mx-1 h-6 w-px bg-line" />
        <button type="button" className="le-tool" disabled={!editable || !undo.length} onClick={doUndo} title={t.undoTitle}>{t.undo}</button>
        <button type="button" className="le-tool" disabled={!editable || !redo.length} onClick={doRedo} title={t.redoTitle}>{t.redo}</button>
        <span className="mx-1 h-6 w-px bg-line" />
        <button type="button" className="le-tool" onClick={() => setZoom((z) => Math.max(.5, round(z - .25, .25)))} aria-label={t.zoomOut}>−</button>
        <button type="button" className="le-tool w-16 justify-center" onClick={() => setZoom(1)} title={t.resetZoom}>{Math.round(zoom * 100)}%</button>
        <button type="button" className="le-tool" onClick={() => setZoom((z) => Math.min(4, round(z + .25, .25)))} aria-label={t.zoomIn}>+</button>
        <button type="button" className="le-tool" aria-pressed={showGuides} onClick={() => setGuidesToggle(!showGuides)}>{t.guides}</button>
        <button type="button" className="le-tool" onClick={startEditorTour} title={editorText.tour.replay}>? {editorText.tour.replay}</button>
        <EditorTour />
        <button type="button" data-option="styles" className="le-tool" aria-pressed={stylesOpen} aria-expanded={stylesOpen} disabled={!editable} onClick={() => {
          chooseTool("styles");
        }}>{t.styles}</button>
        {problemCount > 0 && (
          <button type="button" className="le-tool le-fix" disabled={!editable} onClick={spaceOut} title={t.fixOverlapsTitle}>
            ⚠ {t.fixOverlaps} <span className="le-fix-count">{problemCount}</span>
          </button>
        )}
        {saved && editable && (
          <button type="button" className="le-tool" onClick={async () => {
            if (await confirmDialog(t.restoreConfirm, { confirmLabel: t.restore })) {
              setUndo((list) => [...list, layout]);
              const next = { ...content.artwork!, layout: { ...content.artwork?.layout } };
              delete next.layout.unit;
              onChange({ ...content, artwork: next });
              setSelected(null);
            }
          }}>{t.restore}</button>
        )}
      </div>
      {notice && (
        <p role="status" className="le-notice">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label={t.close}>✕</button>
        </p>
      )}

        <div ref={workspace} className="le-workspace" tabIndex={0} onKeyDown={onKeyDown}
          onContextMenu={(event) => openMenu(event, null)}
          onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
          onPointerDown={(event) => {
            if (!event.shiftKey) pick([]);
            const box = workspace.current?.querySelector(".le-page")?.getBoundingClientRect();
            if (!box) return;
            const x = (event.clientX - box.left) / scale;
            if (x >= 0 && x <= size.width && allowed.includes(panelAt(x))) setActive(panelAt(x));
            // Dragging on an empty spot draws a selection box (not on the workspace's scroll bars).
            const area = workspace.current!;
            const outer = area.getBoundingClientRect();
            const onBars = event.clientX > outer.left + area.clientWidth || event.clientY > outer.top + area.clientHeight;
            if (editable && event.button === 0 && !onBars) {
              begin(event, { kind: "marquee", start: toMm(event), add: event.shiftKey ? picked : [] });
            }
          }}>
          <div className="le-page" style={{ width: size.width * scale, height: size.height * scale }}>
            <canvas ref={canvas} role="img" aria-label={t.artwork} />
            <div className="le-overlay">
              {showGuides && (<>
                <div className="le-fold" style={{ left: (size.width / 3) * scale }} />
                <div className="le-fold" style={{ left: ((2 * size.width) / 3) * scale }} />
                <div className="le-safe" style={{ inset: SAFE_MARGIN * scale }} />
                {panels.map((panel) => (
                  <span key={panel} className="le-ruler" style={{ left: ((panel === "back" ? 0 : panel === "front" ? 1 : 2) * size.width / 3) * scale + 4, top: -16 }}>{PANEL_NAMES[panel]}</span>
                ))}
                <span className="le-ruler" style={{ right: 0, bottom: -16 }} dir="ltr">{size.width} × {size.height} mm</span>
              </>)}
              {focus === "sides" && (
                <div className="le-dim" style={{ left: third * scale, width: third * scale }}>{t.frontStep}<br />{t.stepThree}</div>
              )}
              {focus === "front" && [0, 2].map((n) => (
                <div key={n} className="le-dim" style={{ left: n * third * scale, width: third * scale }}>{PANEL_LABEL[n]}<br />{t.stepFour}</div>
              ))}
              {allowed.length > 1 && (
                <div className="le-active" style={{ left: active * third * scale, width: third * scale }} aria-hidden="true" />
              )}
              {fontsReady && shown.elements.map((e) => !e.hidden && (inFocus(e) || e.id === selected) && (
                <div key={e.id} className="le-box" data-selected={picked.includes(e.id)} data-locked={Boolean(e.locked)} data-empty={empty(e)}
                  data-warn={prefs.warnOutlines && inFocus(e) ? warnOf(e) : undefined}
                  title={[e.name ?? (e.field ? labelOf(e.field) : e.type), warnOf(e) === "overlap" ? t.warnOverlap : warnOf(e) === "fold" ? t.warnFold : ""].filter(Boolean).join(" · ")}
                  style={{ left: e.x * scale, top: e.y * scale, width: e.w * scale, height: e.h * scale, transform: e.rotation ? `rotate(${e.rotation}deg)` : undefined }}
                  onPointerDown={(event) => {
                    event.stopPropagation();
                    if (allowed.includes(panelAt(e.x + e.w / 2))) setActive(panelAt(e.x + e.w / 2));
                    if (event.shiftKey && editable) {
                      // Shift+click adds the block to the selection, or takes it out.
                      pick(picked.includes(e.id) ? picked.filter((id) => id !== e.id) : [...picked, e.id]);
                      workspace.current?.focus({ preventScroll: true });
                      return;
                    }
                    if (multi.includes(e.id)) {
                      // Dragging one of several selected blocks moves them all.
                      setSelected(e.id);
                      if (event.button === 0) begin(event, { kind: "group", ids: multi, start: toMm(event), before: layout });
                      return;
                    }
                    pick([e.id]);
                    if (!e.locked && event.button === 0) begin(event, { kind: "move", id: e.id, start: toMm(event), origin: e, before: layout });
                  }}
                  onDoubleClick={() => {
                    if (inlineEditable(e)) {
                      pick([e.id]);
                      setEditing(e.id);
                    } else document.getElementById("le-text")?.focus();
                  }}
                  onContextMenu={(event) => openMenu(event, e.id)}>
                  {e.id === editing && (
                    <textarea
                      className="le-inline"
                      aria-label={e.name ?? (e.field ? labelOf(e.field) : t.text)}
                      dir="auto"
                      spellCheck
                      value={e.type === "field" ? content.fields[e.field ?? ""] ?? "" : e.text ?? ""}
                      ref={(el) => {
                        // Opens with the caret at the end of the text.
                        if (el && inlineFocused.current !== e.id) {
                          inlineFocused.current = e.id;
                          el.focus({ preventScroll: true });
                          el.setSelectionRange(el.value.length, el.value.length);
                        }
                      }}
                      style={{
                        fontFamily: fontFamily(e.font),
                        fontSize: (e.size ?? 9) * PT * scale,
                        fontWeight: e.weight ?? 400,
                        fontStyle: e.italic ? "italic" : "normal",
                        lineHeight: e.lineHeight ?? 1.22,
                        letterSpacing: `${e.tracking ?? 0}em`,
                        textTransform: e.uppercase ? "uppercase" : "none",
                        textAlign: e.align ?? "left",
                        color: e.color ?? ink,
                      }}
                      onPointerDown={(event) => event.stopPropagation()}
                      onDoubleClick={(event) => event.stopPropagation()}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          setEditing(null);
                          workspace.current?.focus({ preventScroll: true });
                        }
                      }}
                      onChange={(event) => (e.type === "field" ? setFieldText(e.field!, event.target.value) : patch(e.id, { text: event.target.value }))}
                    />
                  )}
                  {e.id === selected && !multi.length && e.id !== editing && editable && !e.locked && (<>
                    {HANDLES.filter((hd) => !textual(e) || barcodeOf(e, content) || !["n", "s"].includes(hd)).map((hd) => (
                      <span key={hd} className="le-handle" style={{ left: `${HANDLE_POS[hd][0] * 100}%`, top: `${HANDLE_POS[hd][1] * 100}%`, cursor: CURSOR[hd] }}
                        onPointerDown={(event) => begin(event, { kind: "resize", id: e.id, handle: hd, start: toMm(event), origin: e, before: layout })} />
                    ))}
                    <span className="le-rotate" title={t.rotate}
                      onPointerDown={(event) => begin(event, { kind: "rotate", id: e.id, centre: { x: e.x + e.w / 2, y: e.y + e.h / 2 }, origin: e, before: layout })} />
                  </>)}
                </div>
              ))}
              {marquee && (
                <div className="le-marquee" style={{ left: marquee.x * scale, top: marquee.y * scale, width: marquee.w * scale, height: marquee.h * scale }} />
              )}
              {editable && !draft && !marquee && (() => {
                // A floating bar over the selection: text styles for one text block, alignment for several.
                const box = multi.length ? groupBox(multi)
                  : element && !element.locked && ((textual(element) && !barcodeOf(element, content)) || (element.type === "image" && element.src)) ? element : null;
                if (!box) return null;
                // Above the selection, clear of the rotation handle of a single block; below it near the top.
                const above = box.y * scale - (multi.length ? 46 : 66);
                const style = { left: Math.max(0, box.x * scale), top: above >= -36 ? above : (box.y + box.h) * scale + 10 };
                const stop = (event: React.SyntheticEvent) => event.stopPropagation();
                if (multi.length) {
                  return (
                    <div className="le-float" style={style} role="toolbar" aria-label={plur(locale, t.selectedCount, multi.length)}
                      onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
                      <span className="le-float-label">{plur(locale, t.selectedCount, multi.length)}</span>
                      {(["left", "center", "right", "top", "middle", "bottom"] as const).map((where) => (
                        <button key={where} type="button" onClick={() => alignGroup(multi, where)} title={t.alignTogether[where]} aria-label={t.alignTogether[where]}>
                          {{ left: "⇤", center: "↔", right: "⇥", top: "⤒", middle: "↕", bottom: "⤓" }[where]}
                        </button>
                      ))}
                      <button type="button" disabled={multi.length < 3} onClick={() => spaceEvenly(multi)} title={t.spaceEvenly} aria-label={t.spaceEvenly}>☰</button>
                      <span className="le-float-sep" />
                      <button type="button" onClick={() => copy(multi)} title={`${t.copy} (Ctrl+C)`}>{t.copy}</button>
                      <button type="button" className="text-danger" onClick={() => removeMany(multi)} title={`${t.delete} (Del)`} aria-label={t.delete}>🗑</button>
                    </div>
                  );
                }
                const e = element!;
                if (e.type === "image") {
                  return (
                    <div className="le-float" style={style} role="toolbar" aria-label={t.logoColour}
                      onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
                      <span className="le-float-label">{t.logoColour}</span>
                      {logoTools(e, true)}
                    </div>
                  );
                }
                return (
                  <div className="le-float" style={style} role="toolbar" aria-label={t.textStyle}
                    onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
                    <select value={e.font ?? "roboto-condensed"} onChange={(event) => patch(e.id, { font: event.target.value })} aria-label={t.typeface}
                      style={{ fontFamily: fontFamily(e.font) }}>
                      {FONTS.map((f) => <option key={f.key} value={f.key} style={{ fontFamily: f.family }}>{f.label}</option>)}
                    </select>
                    <button type="button" onClick={() => patch(e.id, { size: Math.max(3, round((e.size ?? 9) - .5, .5)) })} aria-label={t.smaller}>−</button>
                    <input type="number" className="le-float-size" aria-label={t.size} step={.5} min={3} max={300} value={e.size ?? 9}
                      onChange={(event) => { const v = Number(event.target.value); if (event.target.value !== "" && Number.isFinite(v)) patch(e.id, { size: Math.max(3, Math.min(300, v)) }); }} />
                    <button type="button" onClick={() => patch(e.id, { size: Math.min(300, round((e.size ?? 9) + .5, .5)) })} aria-label={t.bigger}>+</button>
                    <span className="le-float-sep" />
                    <button type="button" className="font-bold" aria-pressed={(e.weight ?? 400) >= 700} onClick={() => patch(e.id, { weight: (e.weight ?? 400) >= 700 ? 400 : 700 })} aria-label={t.bold}>B</button>
                    <button type="button" className="italic" aria-pressed={Boolean(e.italic)} onClick={() => patch(e.id, { italic: !e.italic })} aria-label={t.italic}>I</button>
                    <label className="le-float-colour" title={t.textColour}>
                      <span style={{ background: e.color ?? ink }} />
                      <input type="color" value={/^#[0-9a-f]{6}$/i.test(e.color ?? "") ? e.color : "#1c1a16"} aria-label={t.textColour}
                        onChange={(event) => patch(e.id, { color: event.target.value })} />
                    </label>
                    <span className="le-float-sep" />
                    {(["left", "center", "right"] as const).map((a) => (
                      <button key={a} type="button" aria-pressed={(e.align ?? "left") === a} onClick={() => patch(e.id, { align: a })} aria-label={alignName[a]}>
                        {a === "left" ? "⟸" : a === "center" ? "≡" : "⟹"}
                      </button>
                    ))}
                  </div>
                );
              })()}
              {guides.map((g, index) => (
                <div key={index} className="le-guide" style={g.axis === "x"
                  ? { left: g.at * scale, top: -20, bottom: -20, width: 1 }
                  : { top: g.at * scale, left: -20, right: -20, height: 1 }} />
              ))}
            </div>
          </div>
        </div>
        {footer}
      </div>

        <aside className="ws-side le-tools text-sm" aria-label={t.sidePanel}>
          <nav className="le-rail" aria-label={t.sidePanel}>
            {tools.map((item) => (
              <button key={item.key} type="button" className="le-rail-item" aria-pressed={view === item.key} disabled={item.disabled}
                data-state={item.state} data-key={item.key} onClick={() => chooseTool(item.key)}
                title={item.state === "error" ? t.sectionErrors : item.state === "warning" ? t.sectionWarnings : fmt(t.sectionHints[item.key], { n: LABEL_STYLES.length })}>
                <span className="le-rail-icon" aria-hidden="true">{SECTION_ICONS[item.key]}</span>
                <span className="le-rail-label">{item.label}</span>
                {item.state && <span className="le-rail-badge">{item.count ?? "!"}</span>}
              </button>
            ))}
          </nav>
          {element && section("block", element.name || (element.field ? labelOf(element.field) : t.tabBlock),
            warnOf(element) === "overlap" ? "error" : warnOf(element) ? "warning" : undefined, undefined, (
            <fieldset className="grid gap-3" disabled={!editable}>
              <div className="flex items-center justify-between gap-2">
                <input className="input min-h-9 px-2 text-sm font-semibold" aria-label={t.elementName} maxLength={60}
                  value={element.name ?? ""} placeholder={element.field ? labelOf(element.field) : element.type}
                  onChange={(e) => patch(element.id, { name: e.target.value })} />
                <button type="button" className="le-tool le-mini" onClick={() => setSelected(null)} aria-label={t.deselect}>✕</button>
              </div>
              {element.type === "field" && (
                <label className="field studio-field-with-help text-xs"><span className="studio-field-head">{labelOf(element.field ?? "")} <span className="font-normal text-mid">{t.sameText}</span></span>
                  {fieldHelp?.(element.field ?? "")}
                  <textarea id="le-text" className="input py-1.5 text-sm" rows={4} maxLength={2000} value={content.fields[element.field ?? ""] ?? ""}
                    onChange={(e) => setFieldText(element.field!, e.target.value)} />
                  {editable && (
                    <PlaceholderFill text={content.fields[element.field ?? ""] ?? ""} idKey={`le-${element.field}`} onChange={(text) => setFieldText(element.field!, text)} />
                  )}
                  {element.field === "barcode" && (
                    <BarcodeHint text={content.fields.barcode ?? ""} widthMm={element.w - (element.padding ?? 0) * 2} barHeight={element.barHeight}
                      fitMm={third - SAFE_MARGIN * 2 - (element.padding ?? 0) * 2}
                      market={market} olivedBrand={Boolean(line) || template.variant?.product.slug === "oussoul"}
                      onResize={editable ? (value) => {
                        const code = barcodeOf(element, content);
                        if (!code) return;
                        const pad = element.padding ?? 0;
                        const w = symbolModules(code) * MODULE_MM * value / 100 + pad * 2;
                        // Grows from its centre, then is kept inside its side of the label.
                        const left = panelAt(element.x + element.w / 2) * third;
                        const x = Math.min(Math.max(element.x + (element.w - w) / 2, left + SAFE_MARGIN), left + third - SAFE_MARGIN - w);
                        patch(element.id, { w: round(w, .05), x: round(Math.max(x, left), .05) });
                      } : undefined}
                      onChange={(text) => {
                        const next = { ...content, fields: { ...content.fields, barcode: text } };
                        onChange({ ...next, artwork: { font: "sans", panels: {}, ...next.artwork, layout: { ...next.artwork?.layout, unit: fitLayout(layout, next) } } });
                      }} />
                  )}
                </label>
              )}
              {(() => {
                const code = barcodeOf(element, content);
                if (!code) return null;
                const pad = element.padding ?? 0;
                const moduleMm = moduleFor(code, element.w - pad * 2);
                const percent = Math.round((moduleMm / MODULE_MM) * 100);
                const bar = element.barHeight ?? defaultBarHeight(code, moduleMm);
                const setSize = (value: number) => {
                  const w = symbolModules(code) * MODULE_MM * Math.min(200, Math.max(60, value)) / 100 + pad * 2;
                  patch(element.id, { w: round(w, .05), x: round(element.x + (element.w - w) / 2, .05) });
                };
                return (
                  <div className="studio-barcode-panel">
                    <span className="ws-section-title">{t.barcodeSize}</span>
                    <div className="grid grid-cols-2 gap-2">
                      {num(t.size, percent, setSize, { unit: "%", step: 5, min: 60, max: 200 })}
                      {num(t.barHeight, bar, (v) => patch(element.id, { barHeight: Math.min(60, Math.max(MIN_BAR_MM, v)) }), { unit: "mm", step: .5, min: MIN_BAR_MM, max: 60 })}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {[80, 100, 120].map((p) => (
                        <button key={p} type="button" className="le-tool le-mini" aria-pressed={percent === p} onClick={() => setSize(p)}>{p}%</button>
                      ))}
                      <button type="button" className="le-tool le-mini" onClick={() => patch(element.id, { barHeight: undefined })} title={t.shortBarsTitle}>{t.shortBars}</button>
                      <button type="button" className="le-tool le-mini" onClick={() => patch(element.id, { barHeight: Math.round(nominalBarHeight(code, moduleMm) * 10) / 10 })} title={t.fullHeightTitle}>{t.fullHeight}</button>
                    </div>
                    <span className="ws-section-title">{t.numberUnder}</span>
                    <div className="flex flex-wrap gap-1">
                      <button type="button" className="le-tool le-mini" aria-pressed={(element.barcodeStyle ?? "gs1") === "gs1"} onClick={() => patch(element.id, { barcodeStyle: "gs1" })}>{t.retailGs1}</button>
                      <button type="button" className="le-tool le-mini" aria-pressed={element.barcodeStyle === "simple"} onClick={() => patch(element.id, { barcodeStyle: "simple" })}>{t.simpleCentred}</button>
                    </div>
                    <span className="text-xs text-mid">{t.barcodeTip}</span>
                  </div>
                );
              })()}
              {element.type === "text" && (
                <label className="field text-xs">{t.text}
                  <textarea id="le-text" className="input py-1.5 text-sm" rows={3} maxLength={2000} value={element.text ?? ""}
                    onChange={(e) => patch(element.id, { text: e.target.value })} />
                </label>
              )}
              <div className="grid grid-cols-2 gap-2">
                {num("X", element.x, (v) => patch(element.id, { x: v }), { unit: "mm" })}
                {num("Y", element.y, (v) => patch(element.id, { y: v }), { unit: "mm" })}
                {num(t.width, element.w, (v) => patch(element.id, { w: Math.max(1, v) }), { unit: "mm", min: 1 })}
                {textual(element) ? <p className="self-end pb-2 text-xs text-mid">{fmt(t.heightFits, { mm: mm(element.h) })}</p>
                  : num(t.height, element.h, (v) => patch(element.id, { h: Math.max(.5, v) }), { unit: "mm", min: .5 })}
                {num(t.rotation, element.rotation ?? 0, (v) => patch(element.id, { rotation: Math.max(-360, Math.min(360, v)) }), { unit: "°", step: 1 })}
                {num(t.opacity, Math.round((element.opacity ?? 1) * 100), (v) => patch(element.id, { opacity: Math.max(0, Math.min(1, v / 100)) }), { unit: "%", step: 5, min: 0, max: 100 })}
              </div>

              {textual(element) && (<>
                <label className="field text-xs">{t.typeface}
                  <select className="input min-h-9 px-2 text-sm" value={element.font ?? "roboto-condensed"} onChange={(e) => patch(element.id, { font: e.target.value })}>
                    {[...new Set(FONTS.map((f) => f.group))].map((group) => (
                      <optgroup key={group} label={t.fontGroups[group] ?? group}>
                        {FONTS.filter((f) => f.group === group).map((f) => <option key={f.key} value={f.key} style={{ fontFamily: f.family }}>{f.label}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {num(t.size, element.size ?? 9, (v) => patch(element.id, { size: Math.max(3, Math.min(300, v)) }), { unit: "pt", step: .5, min: 3 })}
                  <label className="field text-xs">{t.weight}
                    <select className="input min-h-9 px-2 text-sm" value={element.weight ?? 400} onChange={(e) => patch(element.id, { weight: Number(e.target.value) as LabelElement["weight"] })}>
                      <option value={400}>{t.regular}</option><option value={500}>{t.medium}</option><option value={600}>{t.semibold}</option><option value={700}>{t.bold}</option>
                    </select>
                  </label>
                  {num(t.lineHeight, element.lineHeight ?? 1.22, (v) => patch(element.id, { lineHeight: Math.max(.7, Math.min(3, v)) }), { step: .05 })}
                  {num(t.letterSpacing, Math.round((element.tracking ?? 0) * 1000), (v) => patch(element.id, { tracking: Math.max(-.1, Math.min(.6, v / 1000)) }), { step: 10, unit: "‰" })}
                </div>
                <p className="text-xs text-mid">{fmt(t.xHeight, { mm: mm(xHeightMm) })}</p>
                <div className="flex flex-wrap gap-1">
                  {(["left", "center", "right"] as const).map((a) => (
                    <button key={a} type="button" className="le-tool le-mini" aria-pressed={(element.align ?? "left") === a} onClick={() => patch(element.id, { align: a })}>
                      {a === "left" ? "⟸" : a === "center" ? "≡" : "⟹"}<span className="sr-only">{alignName[a]}</span>
                    </button>
                  ))}
                  <button type="button" className="le-tool le-mini font-bold" aria-pressed={(element.weight ?? 400) >= 700} onClick={() => patch(element.id, { weight: (element.weight ?? 400) >= 700 ? 400 : 700 })}>B</button>
                  <button type="button" className="le-tool le-mini italic" aria-pressed={Boolean(element.italic)} onClick={() => patch(element.id, { italic: !element.italic })}>I</button>
                  <button type="button" className="le-tool le-mini" aria-pressed={Boolean(element.uppercase)} onClick={() => patch(element.id, { uppercase: !element.uppercase })}>AA</button>
                  <button type="button" className="le-tool le-mini" aria-pressed={Boolean(element.table)} onClick={() => patch(element.id, { table: !element.table })} title={t.tableTitle}>{t.table}</button>
                </div>
                {colour(t.textColour, element.color, (v) => patch(element.id, { color: v ?? "#1c1a16" }))}
                <div className="grid grid-cols-2 gap-2">
                  {colour(t.boxFill, element.fill, (v) => patch(element.id, { fill: v }), true)}
                  {num(t.boxPadding, element.padding ?? 0, (v) => patch(element.id, { padding: Math.max(0, Math.min(20, v)) }), { unit: "mm", min: 0 })}
                </div>
              </>)}

              {element.type === "shape" && (<>
                <div className="flex gap-1">
                  {(["rect", "ellipse", "line"] as const).map((s) => (
                    <button key={s} type="button" className="le-tool le-mini" aria-pressed={(element.shape ?? "rect") === s} onClick={() => patch(element.id, { shape: s })}>
                      {s === "rect" ? t.shapeBox : s === "ellipse" ? t.shapeEllipse : t.shapeLine}
                    </button>
                  ))}
                </div>
                {element.shape !== "line" && colour(t.fill, element.fill, (v) => patch(element.id, { fill: v }), true)}
                {colour(t.outline, element.stroke, (v) => patch(element.id, { stroke: v }), true)}
                <div className="grid grid-cols-2 gap-2">
                  {num(t.outlineWidth, element.strokeWidth ?? .3, (v) => patch(element.id, { strokeWidth: Math.max(0, Math.min(20, v)) }), { unit: "mm", step: .05, min: 0 })}
                  {element.shape !== "line" && element.shape !== "ellipse" && num(t.cornerRadius, element.radius ?? 0, (v) => patch(element.id, { radius: Math.max(0, Math.min(100, v)) }), { unit: "mm", min: 0 })}
                </div>
              </>)}

              {element.type === "image" && (<>
                {element.src && logoTools(element, false)}
                <button type="button" data-option="images" className="le-tool justify-self-start" onClick={() => setLibrary("replace")}>{t.replaceImage}</button>
              </>)}

              {allowed.length > 1 && (
                <div className="grid gap-1">
                  <span className="text-xs font-medium">{t.panel}</span>
                  <div className="flex flex-wrap gap-1">
                    {allowed.map((n) => {
                      const here = panelAt(element.x + element.w / 2);
                      return (
                        <button key={n} type="button" className="le-tool le-mini" aria-pressed={here === n} disabled={element.locked || here === n}
                          onClick={() => { patch(element.id, { x: element.x + (n - here) * third }); setActive(n); }}>
                          {here === n ? PANEL_LABEL[n] : moveTo(n)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              <div className="grid gap-1">
                <span className="text-xs font-medium">{t.alignOnPanel}</span>
                <div className="flex flex-wrap gap-1">
                  {(["left", "center", "right", "top", "middle", "bottom"] as const).map((where) => (
                    <button key={where} type="button" className="le-tool le-mini" disabled={element.locked} onClick={() => alignTo(element.id, where)}>{t.align[where]}</button>
                  ))}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                <button type="button" className="le-tool le-mini" onClick={() => reorder(element.id, "top")} title={t.bringToFront}>⇈</button>
                <button type="button" className="le-tool le-mini" onClick={() => reorder(element.id, "up")} title={t.bringForward}>↑</button>
                <button type="button" className="le-tool le-mini" onClick={() => reorder(element.id, "down")} title={t.sendBackward}>↓</button>
                <button type="button" className="le-tool le-mini" onClick={() => reorder(element.id, "bottom")} title={t.sendToBack}>⇊</button>
                <button type="button" className="le-tool le-mini" aria-pressed={Boolean(element.locked)} onClick={() => patch(element.id, { locked: !element.locked })}>{element.locked ? t.locked : t.lock}</button>
                <button type="button" className="le-tool le-mini" onClick={() => duplicate(element.id)} title={t.duplicateTitle}>{t.duplicate}</button>
                <button type="button" className="le-tool le-mini text-danger" disabled={element.locked} onClick={() => remove(element.id)} title={t.delete}>{t.delete}</button>
              </div>
            </fieldset>
          ))}
          {section("text", t.tabText, issues?.errors ? "error" : issues?.warnings ? "warning" : undefined, (issues?.errors || issues?.warnings) || undefined, (
            <fieldset className="grid gap-3" disabled={!editable}>
              <p className="le-tip">{t.textTip}</p>
              {sidebar}
            </fieldset>
          ))}
          {editable && section("styles", t.styles, undefined, undefined, (
            <div className="le-styles-panel">
              <p className="le-drawer-lead">{t.stylesLead}</p>
                {decorBlocks.length > 0 && (
                  <button type="button" className="le-tool le-edit-shapes" onClick={() => openTool("colours")}>
                    <span aria-hidden="true">◐</span> {t.editShapes}
                  </button>
                )}
                <button type="button" className="le-tool le-generate" disabled={readingLogo} onClick={generateFromLogo} title={t.fromLogoHint}>
                  {logoSrc && (<>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a client's uploaded logo, any size */}
                    <img src={logoSrc} alt="" />
                  </>)}
                  {readingLogo ? t.readingLogo : logoSrc ? t.generateFromLogo : t.noLogo}
                </button>
                <button type="button" data-option="images" className="le-tool le-generate" onClick={() => { setPhotoStyle(undefined); setLibrary("photo"); }} title={t.photoHint}>
                  {currentPhoto && (<>
                    {/* eslint-disable-next-line @next/next/no-img-element -- the client's own photo, any size */}
                    <img src={currentPhoto} alt="" />
                  </>)}
                  {t.choosePhoto}
                </button>
                <label className="le-drawer-region">
                  <span>{t.styleRegion}</span>
                  <select className="input min-h-9 px-2 text-sm" value={styleRegion} onChange={(event) => { setStyleRegion(event.target.value as typeof styleRegion); if (styleFilter === "logo") setStyleFilter("all"); }}>
                    <option value="all">{fmt(t.allRegions, { n: LABEL_STYLES.length })}</option>
                    {STYLE_REGIONS.map((region) => (
                      <option key={region} value={region}>{t.regions[region]} · {LABEL_STYLES.filter((style) => style.region === region).length}</option>
                    ))}
                  </select>
                </label>
                <div className="le-styles-filter" role="group" aria-label={t.stylesTitle}>
                  {(["all", "theme", "photo", "clear", "layout", "multi", "shapes", "light", "dark", "twoTone", "logo"] as const).map((key) => (
                    <button key={key} type="button" aria-pressed={styleFilter === key} onClick={() => setStyleFilter(key)}>
                      {t.styleFilters[key]}{key === "logo" && generated ? ` · ${generated.length}` : ""}
                    </button>
                  ))}
                </div>
                <div className="le-styles-list">
                  {styleFilter === "logo" ? (
                    generated ? generated.map(({ key, palette }) => (
                      <button key={key} type="button" className="le-style" onClick={() => choosePalette(key, palette)}>
                        {stylePreview(palette, LABEL_STYLES[0]!)}
                        <span className="le-style-name">{t.logoPalettes[key]}</span>
                      </button>
                    )) : (
                      <p className="le-styles-empty">{t.logoEmpty}</p>
                    )
                  ) : (() => {
                    const shownStyles = LABEL_STYLES.filter((style) => (styleFilter === "all" || (styleFilter === "layout" ? Boolean(style.arrange) : style.group === styleFilter)) && (styleRegion === "all" || style.region === styleRegion));
                    return shownStyles.length ? shownStyles.map((style) => (
                      <button key={style.key} type="button" className="le-style" onClick={() => chooseStyle(style)}>
                        {stylePreview(style.palette, style)}
                        <span className="le-style-name">{style.name}</span>
                      </button>
                    )) : <p className="le-styles-empty">{t.noStyles}</p>;
                  })()}
                </div>
            </div>
          ))}
          {section("colours", t.tabColours, undefined, undefined, (
            <fieldset className="le-colours" disabled={!editable}>
              <div className="le-colours-block">
                <h3 className="le-colours-title">{t.colourSets}</h3>
                <p className="le-drawer-lead">{t.colourSetsHint}</p>
                <div className="le-sets">
                  {(logoSets ?? []).concat(randomColourSets(setSeed)).map((set) => (
                    <button key={set.key} type="button" className="le-set" onClick={() => chooseColourSet(set)} title={t.useColourSet}
                      style={{ background: set.palette.background }}>
                      {set.tones.map((colour, i) => <i key={i} style={{ background: colour }} />)}
                      <b style={{ background: set.palette.ink }} />
                    </button>
                  ))}
                </div>
                <div className="le-colours-actions">
                  <button type="button" className="le-tool le-generate" onClick={() => setSetSeed((n) => n + 1)}>🎲 {t.generateColours}</button>
                  <button type="button" className="le-tool le-generate" disabled={readingLogo} onClick={() => void makeLogoSets()} title={t.fromLogoHint}>
                    {readingLogo ? t.readingLogo : logoSrc ? `✨ ${t.coloursFromLogo}` : t.noLogo}
                  </button>
                </div>
              </div>

              <div className="le-colours-block">
                <h3 className="le-colours-title">{t.backgrounds}</h3>
                {panels.map((panel) => (
                  <div key={panel} className="grid gap-1">
                    {colour(PANEL_NAMES[panel], solid(shown.backgrounds?.[panel] ?? content.colors.primary), (v) =>
                      commit({ ...layout, backgrounds: { ...layout.backgrounds, [panel]: v ?? content.colors.primary } }))}
                    <button type="button" className="le-tool le-mini le-clear-toggle justify-self-start" aria-pressed={shown.backgrounds?.[panel] === TRANSPARENT}
                      onClick={() => commit({ ...layout, backgrounds: { ...layout.backgrounds, [panel]: shown.backgrounds?.[panel] === TRANSPARENT ? content.colors.primary : TRANSPARENT } })}>
                      <span className="le-clear-swatch" aria-hidden="true" /> {t.clearPanel}
                    </button>
                  </div>
                ))}
                <button type="button" className="le-tool justify-self-start" onClick={() =>
                  commit({ ...layout, backgrounds: { back: TRANSPARENT, front: TRANSPARENT, right: TRANSPARENT } })}>
                  <span className="le-clear-swatch" aria-hidden="true" /> {t.makeClear}
                </button>
                <button type="button" className="le-tool justify-self-start" onClick={() =>
                  commit({ ...layout, backgrounds: { back: shown.backgrounds?.front ?? content.colors.primary, front: shown.backgrounds?.front ?? content.colors.primary, right: shown.backgrounds?.front ?? content.colors.primary } })}>
                  {t.frontColourAll}
                </button>
              </div>

              <div className="le-colours-block">
                <div className="le-decor-head">
                  <h3 className="le-colours-title">{t.decorTitle}</h3>
                  {decorBlocks.length > 0 && (
                    <button type="button" className="le-decor-remove" onClick={() => commit({ ...layout, elements: layout.elements.filter((e) => !isDecor(e)) })}>{t.decorRemove}</button>
                  )}
                </div>
                {shapeBlocks.length === 0 ? <p className="le-drawer-lead">{t.noShapes}</p> : (<>
                  <p className="le-drawer-lead">{t.decorHint}</p>
                  {shapeBlocks.some(roundable) && (
                    <label className="le-round-all">
                      <span className="le-round-icon" aria-hidden="true" style={{ borderRadius: `${Math.round(roundShare * 50)}%` }} />
                      <span>{t.allCorners}</span>
                      <input type="range" min={0} max={1} step={.05} value={roundShare} onChange={(event) => roundAll(Number(event.target.value))} aria-label={t.allCorners} />
                    </label>
                  )}
                  <div className="le-decor">
                    {shapeBlocks.map((e) => {
                      const key = e.fill && !e.stroke ? "fill" : "stroke";
                      const value = (key === "fill" ? e.fill : e.stroke) ?? "#000000";
                      const max = maxRadius(e);
                      return (
                        <div key={e.id} className="le-decor-row" data-selected={picked.includes(e.id)}>
                          <label className="le-float-colour" title={t.decorColour}>
                            <span style={{ background: value }} />
                            <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"} aria-label={`${t.decorColour}: ${e.name ?? ""}`}
                              onChange={(event) => patch(e.id, { [key]: event.target.value })} />
                          </label>
                          <button type="button" className="le-decor-name" onClick={() => pick([e.id])}>
                            <span className="le-decor-shape" aria-hidden="true" style={{ borderRadius: e.shape === "ellipse" ? "50%" : `${Math.min(50, ((e.radius ?? 0) / Math.max(1, max)) * 50)}%`, ...(key === "fill" ? { background: value } : { border: `2px solid ${value}` }) }} />
                            {e.name ?? t.shapeBox}
                          </button>
                          {roundable(e) ? (
                            <input type="range" className="le-decor-range" min={0} max={max} step={.5} value={Math.min(e.radius ?? 0, max)} aria-label={`${t.decorCorners}: ${e.name ?? ""}`}
                              title={`${t.decorCorners}: ${Math.min(e.radius ?? 0, max)} mm`} onChange={(event) => patch(e.id, { radius: Number(event.target.value) })} />
                          ) : <span className="le-decor-range" />}
                          <button type="button" className="le-decor-x" onClick={() => commit({ ...layout, elements: layout.elements.filter((item) => item.id !== e.id) })} aria-label={`${t.delete}: ${e.name ?? ""}`} title={t.delete}>✕</button>
                        </div>
                      );
                    })}
                  </div>
                </>)}
              </div>

              <div className="le-colours-block">
                <h3 className="le-colours-title">{t.addShape}</h3>
                <div className="le-add-shapes">
                  {(["card", "pill", "circle", "ring", "band", "stripe", "frame", "wave", "dots", "corner"] as const).map((kind) => (
                    <button key={kind} type="button" className="le-add-shape" onClick={() => addDecor(kind)}>
                      <span className="le-add-icon" data-kind={kind} aria-hidden="true"><i /><i /><i /></span>
                      <span>{t.shapeKinds[kind]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </fieldset>
          ))}
          {section("layers", t.tabLayers, overlapCount ? "error" : problemCount ? "warning" : undefined, problemCount || undefined, (
          <div className="grid gap-1">
            <p className="le-tip">{t.layersTip}</p>
            <ul className="grid gap-0.5" role="listbox" aria-label={t.layers}>
              {[...shown.elements].reverse().filter(inFocus).map((e) => (
                <li key={e.id} className="le-layer" role="option" aria-selected={picked.includes(e.id)} data-warn={warnOf(e)}
                  title={warnOf(e) === "overlap" ? t.warnOverlap : warnOf(e) === "fold" ? t.warnFold : undefined}
                  onClick={(event) => (event.shiftKey ? pick(picked.includes(e.id) ? picked.filter((id) => id !== e.id) : [...picked, e.id]) : pick([e.id]))}>
                  <span className="w-4 text-center text-xs text-mid">{e.type === "image" ? "▣" : e.type === "shape" ? "▭" : e.type === "field" ? "¶" : "T"}</span>
                  <span className={`flex-1 truncate ${e.hidden ? "text-mid line-through" : ""} ${empty(e) ? "text-danger" : ""}`}>
                    {e.name || (e.field ? labelOf(e.field) : e.text?.slice(0, 30) || e.type)}
                  </span>
                  {warnOf(e) && <span className="le-layer-warn" aria-hidden="true">⚠</span>}
                  {editable && (<>
                    <button type="button" title={e.hidden ? t.show : t.hide} onClick={(event) => { event.stopPropagation(); patch(e.id, { hidden: !e.hidden }); }}>{e.hidden ? "◌" : "●"}</button>
                    <button type="button" title={e.locked ? t.unlock : t.lock} onClick={(event) => { event.stopPropagation(); patch(e.id, { locked: !e.locked }); }}>{e.locked ? "🔒" : "🔓"}</button>
                  </>)}
                </li>
              ))}
            </ul>
          </div>
          ))}
        </aside>

      {menu && (
        <div ref={menuBox} className="le-menu" role="menu" aria-label={menu.id ? t.blockActions : t.addToLabel}
          style={{ left: menu.x, top: menu.y }} onContextMenu={(event) => event.preventDefault()} onKeyDown={menuKeys}>
      {(() => {
        const target = shown.elements.find((e) => e.id === menu.id) ?? null;
        const run = (action: () => void) => () => { action(); setMenu(null); };
        const panel = panelAt(menu.at.x);
        const onStep = allowed.includes(panel);
        const here = onStep ? menu.at : undefined;
        const panelKey = (["back", "front", "right"] as const)[panel]!;
        const grow = (factor: number) => {
          if (!target) return;
          if (textual(target)) patch(target.id, { size: Math.max(3, Math.min(300, Math.round((target.size ?? 9) * factor * 2) / 2)) });
          else {
            const w = target.w * factor;
            const h = target.h * factor;
            patch(target.id, { w, h, x: target.x + (target.w - w) / 2, y: target.y + (target.h - h) / 2 });
          }
        };
        const colourKey = target ? (textual(target) ? "color" : target.shape === "line" ? "stroke" : target.type === "shape" ? "fill" : null) : null;
        const colourValue = target && colourKey ? (target[colourKey] as string | undefined) : solid(layout.backgrounds?.[panelKey] ?? content.colors.primary);
        const setColour = (value: string | undefined) => {
          if (target && colourKey) patch(target.id, { [colourKey]: value ?? (colourKey === "color" ? ink : undefined) });
          else if (!target) commit({ ...layout, backgrounds: { ...layout.backgrounds, [panelKey]: value ?? content.colors.primary } });
        };
        const item = (label: string, action: () => void, hint?: string, disabled = false) => (
          <button key={label} type="button" role="menuitem" className="le-menu-item" disabled={disabled} onClick={run(action)}>
            <span>{label}</span>{hint && <kbd>{hint}</kbd>}
          </button>
        );
        return (
          <>
            {target ? (<>
              <p className="le-menu-title">{target.name || (target.field ? labelOf(target.field) : target.type)}</p>
              {textual(target) && item(t.editText, () => setTimeout(() => document.getElementById("le-text")?.focus(), 30), t.doubleClick)}
              {target.type === "image" && item(t.replaceImage, () => setLibrary("replace"))}
              <div className="le-menu-row" role="group" aria-label={t.size}>
                <span>{t.size}</span>
                <button type="button" onClick={() => grow(1 / 1.1)} aria-label={t.smaller}>−</button>
                <span className="le-menu-value">{textual(target) ? fmt(t.pt, { n: target.size ?? 9 }) : fmt(t.mm, { n: Math.round(target.w * 10) / 10 })}</span>
                <button type="button" onClick={() => grow(1.1)} aria-label={t.bigger}>+</button>
              </div>
              {textual(target) && (
                <div className="le-menu-row" role="group" aria-label={t.style}>
                  <button type="button" className="font-bold" aria-pressed={(target.weight ?? 400) >= 700} onClick={() => patch(target.id, { weight: (target.weight ?? 400) >= 700 ? 400 : 700 })}>B</button>
                  <button type="button" className="italic" aria-pressed={Boolean(target.italic)} onClick={() => patch(target.id, { italic: !target.italic })}>I</button>
                  <button type="button" aria-pressed={Boolean(target.uppercase)} onClick={() => patch(target.id, { uppercase: !target.uppercase })}>AA</button>
                  {(["left", "center", "right"] as const).map((a) => (
                    <button key={a} type="button" aria-pressed={(target.align ?? "left") === a} onClick={() => patch(target.id, { align: a })} aria-label={alignName[a]}>
                      {a === "left" ? "⟸" : a === "center" ? "≡" : "⟹"}
                    </button>
                  ))}
                </div>
              )}
              {colourKey && (
                <div className="le-menu-colours">
                  <span>{colourKey === "color" ? t.textColour : colourKey === "stroke" ? t.lineColour : t.fill}</span>
                  <div className="studio-swatches">
                    {[...new Set(swatches.map((c) => c.toLowerCase()))].slice(0, 6).map((c) => (
                      <button key={c} type="button" style={{ background: c }} aria-pressed={c === colourValue} aria-label={fmt(t.use, { colour: c.toUpperCase() })} onClick={() => setColour(c)} />
                    ))}
                    <button type="button" className="le-menu-more" onClick={() => setMenuColour((v) => !v)} aria-expanded={menuColour}>{t.hexRgb}</button>
                  </div>
                  {menuColour && <ColorField label={t.colour} value={colourValue} onChange={setColour} clearable={colourKey !== "color"} swatches={swatches} compact />}
                </div>
              )}
              <hr />
              {allowed.length > 1 && allowed.filter((n) => n !== panelAt(target.x + target.w / 2)).map((n) =>
                item(moveTo(n), () => { patch(target.id, { x: target.x + (n - panelAt(target.x + target.w / 2)) * third }); setActive(n); }, undefined, target.locked))}
              {item(t.centreOnPanel, () => alignTo(target.id, "center"), undefined, target.locked)}
              {item(t.bringToFront, () => reorder(target.id, "top"))}
              {item(t.sendToBack, () => reorder(target.id, "bottom"))}
              <hr />
              {item(t.copy, () => copy(picked.includes(target.id) ? picked : [target.id]), "Ctrl+C")}
              {item(t.duplicate, () => duplicate(target.id), "Ctrl+D")}
              {item(target.locked ? t.unlock : t.lock, () => patch(target.id, { locked: !target.locked }))}
              {item(target.hidden ? t.show : t.hide, () => patch(target.id, { hidden: !target.hidden }))}
              {item(t.delete, () => remove(target.id), "Del", target.locked)}
            </>) : (<>
              <p className="le-menu-title">{onStep ? fmt(t.addToThe, { panel: t.panelsInSentence[panel]! }) : t.otherStep}</p>
              {item(t.textHere, () => addText(here), undefined, !onStep)}
              {item(t.imageHere, () => addImageAt(here), undefined, !onStep)}
              {unplaced.length > 0 && (
                <div className="le-menu-fields">
                  <span>{t.fieldHere}</span>
                  {unplaced.slice(0, 8).map((f) => (
                    <button key={f.key} type="button" role="menuitem" className="le-menu-item" disabled={!onStep} onClick={run(() => addField(f.key, here))}>{f.label}</button>
                  ))}
                </div>
              )}
              <div className="le-menu-row" role="group" aria-label={t.shapes}>
                <span>{t.shape}</span>
                <button type="button" disabled={!onStep} onClick={run(() => addShape("rect", here))} title={t.shapeBox}>▭</button>
                <button type="button" disabled={!onStep} onClick={run(() => addShape("ellipse", here))} title={t.shapeEllipse}>◯</button>
                <button type="button" disabled={!onStep} onClick={run(() => addShape("line", here))} title={t.shapeLine}>―</button>
              </div>
              {onStep && (
                <div className="le-menu-colours">
                  <span>{fmt(t.panelBackground, { panel: PANEL_LABEL[panel]! })}</span>
                  <div className="studio-swatches">
                    {[...new Set(swatches.map((c) => c.toLowerCase()))].slice(0, 6).map((c) => (
                      <button key={c} type="button" style={{ background: c }} aria-pressed={c === colourValue} aria-label={fmt(t.use, { colour: c.toUpperCase() })} onClick={() => setColour(c)} />
                    ))}
                    <button type="button" className="le-menu-more" onClick={() => setMenuColour((v) => !v)} aria-expanded={menuColour}>{t.hexRgb}</button>
                  </div>
                  {menuColour && <ColorField label={t.background} value={colourValue} onChange={setColour} swatches={swatches} compact />}
                </div>
              )}
              <hr />
              {item(t.paste, () => paste(here), "Ctrl+V", !clipboard.get().length || !onStep)}
              {item(t.undoItem, doUndo, "Ctrl+Z", !undo.length)}
              {item(t.redoItem, doRedo, "Ctrl+Y", !redo.length)}
            </>)}
          </>
        );
      })()}
        </div>
      )}

      {library && <AssetLibrary onPick={pickImage} onClose={() => { setImageAt(undefined); setLibrary(null); }}
        extra={[{ name: t.oussoulMark, url: oussoulMark.src }]} />}
    </section>
  );
}
