/**
 * Paints the still forest pictures in public/ from components/ForestArt.tsx.
 * The game only shows these pictures, so a TV never has to draw the forest itself.
 * Run after changing the art: npx tsx --tsconfig scripts/tsconfig.json scripts/paint-forest.tsx
 */
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { Behind, Front, Land, Middle } from "../components/ForestArt";
import { GrandmasCottage, StumpHouse } from "../components/Houses";
import { H, W, ground } from "../lib/terrain";

const back = <Behind id="f" />;
const near = (
  <>
    <Middle id="f" />
    <StumpHouse x={64} y={ground(64) - 12} id="f" />
    <GrandmasCottage x={1392} y={ground(1392) - 12} id="f" />
    <Land id="f" />
  </>
);
const wild = (
  <>
    <Behind id="f" />
    <Middle id="f" />
    <Land id="f" />
  </>
);

async function paint(file: string, art: ReactNode, box: [number, number, number, number], width: number, quality: number) {
  const height = Math.round((width * box[3]) / box[2]);
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={box.join(" ")} width={width} height={height}>{art}</svg>,
  );
  const info = await sharp(Buffer.from(svg), { unlimited: true }).webp({ quality, alphaQuality: 90 }).toFile(`public/${file}`);
  console.log(file, info.width, info.height, Math.round(info.size / 1024) + " kB");
}

async function main() {
  await paint("forest-wide.webp", wild, [326, 0, 860, 484], 1920, 72); // behind every page, landscape
  await paint("forest-tall.webp", wild, [560, 0, 250, 500], 900, 72); // behind every page, phones
  await paint("forest-strip.webp", <>{back}{near}</>, [0, 180, W, H - 230], 1080, 72); // the race on the front page
  // The TV map in two layers, so animals on the ridge can pass behind the big trees.
  await paint("map-back.webp", back, [0, 6, W, H - 12], 2220, 78);
  await paint("map-near.webp", <>{near}<Front /></>, [0, 6, W, H - 12], 2220, 80);
}
main();
