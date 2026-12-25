import { CRITTERS, type CritterKind } from "@/components/Critters";

/** Scarf colours, one per player. */
export const PLAYER_COLORS = [
  "#d23c2f", "#2f7f8a", "#f3a531", "#7b4fa0", "#4f8a3a", "#e26d9c",
  "#3a5ba0", "#b5651d", "#1f9e89", "#8c2f5d", "#9ab83a", "#5c4a3a",
];

export type Cast = Map<string, { critter: CritterKind; color: string }>;

/** Same order on every device. localeCompare would sort differently per phone language. */
export const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** One animal and scarf per player, so the TV and every phone agree. */
export function castOf(names: string[]): Cast {
  return new Map(
    [...names].sort(byName).map((n, i) => [n, { critter: CRITTERS[i % CRITTERS.length], color: PLAYER_COLORS[i % PLAYER_COLORS.length] }]),
  );
}
