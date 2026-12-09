"use client";

import { useSyncExternalStore } from "react";

/** A comment pinned on the unit label: where (fractions of the label), its number, and whether it is dealt with. */
export type LabelPin = { id: string; n: number; x: number; y: number; resolved: boolean; body: string };

type PinState = {
  /** The design's conversation is on the page and may be written in: the label offers to pin a comment. */
  enabled: boolean;
  pins: LabelPin[];
  /** Waiting for a click on the label. */
  placing: boolean;
  /** The spot chosen for the comment being written. */
  pending: { x: number; y: number } | null;
  /** The pin and message picked on either side, shown highlighted on both. */
  active: string | null;
  showResolved: boolean;
};

const initial: PinState = { enabled: false, pins: [], placing: false, pending: null, active: null, showResolved: false };
let state = initial;
const listeners = new Set<() => void>();

/**
 * One page shows one design, so the label preview and the conversation share this small store:
 * the thread publishes its pinned comments, the label shows them and reports the spot clicked.
 */
export function setPins(update: Partial<PinState> | ((current: PinState) => Partial<PinState>)) {
  state = { ...state, ...(typeof update === "function" ? update(state) : update) };
  listeners.forEach((listener) => listener());
}

export function resetPins() {
  state = initial;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};

export function usePins(): PinState {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}
