"use client";

import { useStudioI18n } from "@/lib/studio/i18n/client";
import type { DesignStatus } from "@/lib/studio/types";

const TONE: Record<DesignStatus, string> = {
  DRAFT: "text-mid",
  SUBMITTED: "text-gold",
  CHANGES_REQUESTED: "text-danger",
  APPROVED: "text-success",
};

export function StatusBadge({ status }: { status: DesignStatus }) {
  const { m } = useStudioI18n();
  return <span className={`text-sm font-medium ${TONE[status]}`}>{m.status[status]}</span>;
}
