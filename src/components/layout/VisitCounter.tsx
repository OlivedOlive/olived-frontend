"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { stripLocale } from "@/i18n/config";
import { seePage } from "@/lib/visit";

/** Counts each page of the website a visitor opens, without a cookie (lib/visit.ts). */
export function VisitCounter({ locale }: { locale: string }) {
  const path = stripLocale(usePathname());
  useEffect(() => seePage(path, locale), [path, locale]);
  return null;
}
