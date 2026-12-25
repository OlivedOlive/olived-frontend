import type { Messages } from "./i18n/messages/en";
import type { Role } from "./types";

/** The OLIVED team's role, as shown next to their name; null for clients (for them it says nothing useful). */
export const staffRole = (m: Messages, role: Role) =>
  role === "OLIVED_REVIEWER" ? m.frame.staffReviewer : role === "OLIVED_ADMIN" ? m.frame.staffAdmin : role === "OLIVED_DIRECTOR" ? "Director" : null;

export const isAdminRole = (role: Role) => role === "OLIVED_ADMIN" || role === "OLIVED_DIRECTOR";

/** Where someone starts after logging in, without a page asked for in the link. */
export const homeOf = (role: Role) => (role === "OLIVED_DIRECTOR" ? "/studio/director" : role === "OLIVED_ADMIN" ? "/studio/admin" : null);
