"use client";

import { createContext, useContext, type ReactNode } from "react";
import en, { type EditorMessages } from "./editor/en";

const Context = createContext<EditorMessages>(en);

/**
 * Gives the design editor's components their words. Only the design pages load it (and only the one
 * language), so the rest of the Studio does not carry the editor's text. Without it, English.
 */
export function EditorI18nProvider({ messages, children }: { messages: EditorMessages; children: ReactNode }) {
  return <Context value={messages}>{children}</Context>;
}

/** The editor's words in the visitor's language, in a Client Component. */
export const useEditorText = () => useContext(Context);
