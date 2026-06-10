import type { Club } from "@/types";

export const clubs: Club[] = [
  {
    id: "santa-cruz",
    name: "Santa Cruz Futebol Clube",
    shortName: "Santa",
    colors: ["#000000", "#ffffff", "#d62828"],
    stadium: "Arruda",
    logoText: "SCFC",
  },
];

export const defaultClub = clubs[0];
