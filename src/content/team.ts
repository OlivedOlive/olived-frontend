import type { StaticImageData } from "next/image";

/** The teams a buyer talks to, in the order of copy.topics.team.teams, each with the page to start from. */
export const TEAMS = [
  { key: "export", page: "/book-a-call" },
  { key: "quality", page: "/quality/check-a-lot" },
  { key: "label", page: "/private-label/label-design" },
] as const;

/**
 * The people shown under their team on /maison/team. Only real colleagues who agreed to be shown, with their real
 * photo: until OLIVED gives them, the page presents the teams alone.
 */
export const PEOPLE: { name: string; team: (typeof TEAMS)[number]["key"]; photo: StaticImageData; languages: string[] }[] = [];
