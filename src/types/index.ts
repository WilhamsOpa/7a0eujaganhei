export type Position =
  | "GOL"
  | "LD"
  | "ZAG"
  | "LE"
  | "VOL"
  | "MC"
  | "MEI"
  | "PD"
  | "PE"
  | "CA"
  | "ATA";

export interface Club {
  id: string;
  name: string;
  shortName: string;
  colors: string[];
  stadium: string;
  logoText: string;
}

export interface Campaign {
  id: string;
  clubId: string;
  title: string;
  year: number;
  competition: string;
  difficulty: number; // 1-5
  description: string;
  availablePlayerIds: string[];
}

export interface Player {
  id: string;
  name: string;
  nickname?: string;
  number: number;
  positions: Position[];
  mainPosition: Position;
  rating: number;
  attack: number;
  defense: number;
  stamina: number;
  year: number;
  campaignIds: string[];
}

export interface FormationSlot {
  id: string;
  position: Position;
  x: number; // 0..100 (% of field width)
  y: number; // 0..100 (% of field height, 0=top=enemy goal)
}

export interface Formation {
  id: string;
  name: string;
  positions: Position[];
  coordinates: FormationSlot[];
}

export type Style = "Defensivo" | "Equilibrado" | "Ofensivo";
export type Mode = "Clássico" | "De almanaque" | "Ídolos";
