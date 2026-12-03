"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { setPostErrors } from "../post";
import { STUDIO_LANGUAGES, type StudioLocale } from "./config";
import en, { type Messages } from "./messages/en";

type StudioI18n = { locale: StudioLocale; m: Messages };

const Context = createContext<StudioI18n>({ locale: "en", m: en });

/**
 * Gives Client Components the visitor's language and its messages (only that one catalog is sent).
 * Also sets <html lang dir>: the Studio's root layout renders <html> before the request is read.
 */
export function StudioI18nProvider({ locale, messages, children }: { locale: StudioLocale; messages: Messages; children: ReactNode }) {
  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = STUDIO_LANGUAGES[locale].dir;
    setPostErrors(messages.common.genericError, messages.common.networkError);
  }, [locale, messages]);
  return <Context value={{ locale, m: messages }}>{children}</Context>;
}

/** The current language and its messages, in a Client Component. */
export const useStudioI18n = () => useContext(Context);
