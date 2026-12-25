import { CRITTERS, type CritterKind } from "@/components/Critters";

/** Scarf colours, one per player. */
export const PLAYER_COLORS = [
  "#d23c2f", "#2f7f8a", "#f3a531", "#7b4fa0", "#4f8a3a", "#e26d9c",
  "#3a5ba0", "#b5651d", "#1f9e89", "#8c2f5d", "#9ab83a", "#5c4a3a",
];

export type Cast = Map<string, { critter: CritterKind; color: string }>;

/** Same order on every device. localeCompare would sort differently per phone language. */
export const byName = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** Each player's animal, as stored with the room. The scarf colour goes with the animal. */
export function castOf(players: { nickname: string; critter: number | null }[]): Cast {
  return new Map(
    [...players]
      .sort((a, b) => byName(a.nickname, b.nickname))
      .map((p, i) => {
        const n = p.critter ?? i % CRITTERS.length;
        return [p.nickname, { critter: CRITTERS[n], color: PLAYER_COLORS[n] }];
      }),
  );
}
