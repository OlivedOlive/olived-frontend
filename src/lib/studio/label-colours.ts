/** The label colours of the website's bottle previews: paper, words and thin line. */
export const LABEL_COLOURS = {
  cream: { paper: "#f3ead6", ink: "#2f3b22", line: "#b08a3e" },
  green: { paper: "#3f5f2f", ink: "#fff8e6", line: "#d9c07a" },
  black: { paper: "#1d1d1b", ink: "#efe2b8", line: "#b08a3e" },
  gold: { paper: "#c9a45c", ink: "#1d1d1b", line: "#1d1d1b" },
} as const;
export type LabelColour = keyof typeof LABEL_COLOURS;
