/**
 * Paints the still forest pictures in public/ from components/ForestArt.tsx.
 * Run after changing the art: npx tsx --tsconfig scripts/tsconfig.json scripts/paint-forest.tsx
 */
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { Behind, GrandmasCottage, H, Land, Middle, StumpHouse, W, ground } from "../components/ForestArt";

const scene = (houses: boolean) => (
  <>
    <Behind id="f" />
    <Middle id="f" />
    {houses && <StumpHouse x={64} y={ground(64) - 12} id="f" />}
    {houses && <GrandmasCottage x={1392} y={ground(1392) - 12} id="f" />}
    <Land id="f" />
  </>
);

async function paint(file: string, box: [number, number, number, number], width: number, houses: boolean, quality: number) {
  const height = Math.round((width * box[3]) / box[2]);
  const svg = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={box.join(" ")} width={width} height={height}>{scene(houses)}</svg>,
  );
  const info = await sharp(Buffer.from(svg), { unlimited: true }).webp({ quality }).toFile(`public/${file}`);
  console.log(file, info.width, info.height, Math.round(info.size / 1024) + " kB");
}

async function main() {
  await paint("forest-wide.webp", [326, 0, 860, 484], 1920, false, 72); // behind every page, landscape
  await paint("forest-tall.webp", [560, 0, 250, 500], 900, false, 72); // behind every page, phones
  await paint("forest-strip.webp", [0, 180, W, H - 230], 2960, true, 76); // the solo trip, home to Grandma's
}
main();
