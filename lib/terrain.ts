/** The shape of the forest: where the road and the ridge run. Shared by the painted art and the animals on top of it. */

export const W = 1480;
export const H = 600;
export const INK = "#2f2118";
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const xy = (p: number[][]) => p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

/** Height of the road at x. */
export const ground = (x: number) => 392 - 30 * Math.sin(x / 128 - 0.9) - 12 * Math.sin(x / 57 + 1);
/** Height of the trail along the ridge behind. */
export const ridge = (x: number) => 322 - 16 * Math.sin(x / 170 + 1.4) - 6 * Math.sin(x / 60);
export const circles = (list: number[][]) => list.map(([x, y, r]) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(-2 * r).toFixed(1)} 0`).join("");
