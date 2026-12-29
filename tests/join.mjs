// Plays the way into a game with real browsers and the real database functions:
// the code on the TV, in its address, in the QR code and in the database must be one and the same,
// and both ways in must work. A pretend translator tries to garble the pages, as Chrome's did.
//
//   DB_URL=postgresql://… node tests/join.mjs    (build first with NEXT_PUBLIC_SUPABASE_URL=http://localhost:3009)
import { spawn } from "node:child_process";
import http from "node:http";
import jsQR from "jsqr";
import pg from "pg";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const GAMES = 6;
const SITE = "http://localhost:3010";
const db = new pg.Pool({ connectionString: process.env.DB_URL });
let checks = 0;
const is = (got, want, what) => {
  if (got !== want) throw new Error(`${what}: got ${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
  checks++;
};

// Stands in for Supabase's web address: same functions, same anonymous role.
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json" };
const api = http
  .createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d)).on("end", async () => {
      const fn = req.url.match(/^\/rest\/v1\/rpc\/(dc_\w+)$/)?.[1];
      if (req.method === "OPTIONS" || !fn) return res.writeHead(fn ? 200 : 404, cors).end("{}");
      const args = JSON.parse(body || "{}");
      const keys = Object.keys(args);
      const c = await db.connect();
      try {
        await c.query("set role anon");
        const r = await c.query(`select public.${fn}(${keys.map((k, i) => `${k} => $${i + 1}`)}) r`, keys.map((k) => args[k]));
        res.writeHead(200, cors).end(JSON.stringify(r.rows[0]?.r ?? null));
      } catch (e) {
        res.writeHead(400, cors).end(JSON.stringify({ message: e.message }));
      } finally {
        await c.query("reset role");
        c.release();
      }
    });
  })
  .listen(3009);

const site = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", "3010"], { stdio: "ignore" });
const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });

/** Garbles all text a translator is allowed to touch, now and later. */
const translator = () => {
  const garble = () => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode()); )
      if (!n.parentElement.closest('[translate="no"]') && /[a-z]/i.test(n.data) && n.data !== "C") n.data = "C";
  };
  addEventListener("DOMContentLoaded", () => {
    garble();
    new MutationObserver(garble).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
};
async function open(path, locale, viewport, context) {
  context ??= await browser.newContext({ locale, viewport });
  const page = await context.newPage();
  await page.addInitScript(translator);
  await page.goto(SITE + path);
  return page;
}
const phone = { width: 390, height: 844 };
const players = async (code) => (await db.query("select nickname from room_players p join rooms r on r.id = p.room_id where r.code = $1 and active order by joined_at", [code])).rows.map((r) => r.nickname).join();

/** The code box, once the page has had time to fill it in. */
async function codeBox(page, want) {
  const box = page.locator("form input").first();
  for (let i = 0; i < 40 && ((await box.inputValue()) !== want || i < 5); i++) await page.waitForTimeout(100);
  return box.inputValue();
}

async function enter(page, name, code) {
  const nameBox = page.locator("form input").last();
  if (code) await page.locator("form input").first().fill(code);
  await nameBox.fill(name);
  await page.locator('form button[type="submit"]').click();
  await page.locator("form input").first().waitFor({ state: "detached" });
}

let failed;
try {
  for (let i = 0; ; i++) {
    if (await fetch(SITE).then((r) => r.ok, () => false)) break;
    if (i > 60) throw new Error("the site didn't start");
    await new Promise((r) => setTimeout(r, 500));
  }

  const langs = ["pt-PT", "en-GB", "it-IT"];
  // One phone stays in the family for every game, so it always remembers the last one.
  const regular = await browser.newContext({ locale: "pt-PT", viewport: phone });
  for (let g = 0; g < GAMES; g++) {
    const locale = langs[g % 3];
    const tv = await open("/host", locale, { width: 1600, height: 900 });
    is(await tv.locator('meta[name="google"]').getAttribute("content"), "notranslate", "the page refuses translation");
    await tv.waitForFunction((l) => document.documentElement.lang === l, locale.slice(0, 2));
    await tv.locator(".panel > button").click();
    await tv.locator(".big-code .flip").nth(3).waitFor();
    await tv.locator(".tv-grid svg").first().waitFor();
    await tv.waitForTimeout(900);

    const code = new URL(tv.url()).searchParams.get("code");
    is(/^[A-Z]{4}$/.test(code), true, `a code of four letters (${code})`);
    is((await tv.locator(".big-code .flip").allInnerTexts()).join(""), code, "big code on the TV");
    is(await tv.locator(".code-pill").innerText(), code, "small code on the TV");
    const png = PNG.sync.read(await tv.screenshot());
    const qr = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
    is(qr, `${SITE}/join?code=${code}`, "QR code on the TV");
    is((await db.query("select count(*)::int n from rooms where code = $1", [code])).rows[0].n, 1, "room in the database");
    is(await tv.evaluate(() => document.documentElement.lang), locale.slice(0, 2), "language the TV declares");

    // one player scans, one types, in small letters
    const scan = await open(qr.replace(SITE, ""), locale, phone);
    is(await codeBox(scan, code), code, "code after scanning");
    await enter(scan, "Scan");
    const typed = await open("/join", null, null, regular);
    is(await codeBox(typed, ""), "", "no code left over from the last game");
    await enter(typed, "Typed", code.toLowerCase());
    is(await players(code), "Scan,Typed", "players in the room");
    await tv.locator('[data-flip="Typed"]').waitFor();
    checks++;

    // a refresh comes back to the same room, as the same player
    await typed.reload();
    is(await codeBox(typed, code), code, "code after a refresh");
    await enter(typed, "Typed");
    is(await players(code), "Scan,Typed", "players after a refresh");

    // the TV refreshed keeps its room
    await tv.reload();
    await tv.locator(".big-code .flip").nth(3).waitFor();
    is((await tv.locator(".big-code .flip").allInnerTexts()).join(""), code, "big code after a refresh");
    await typed.close();
    await tv.context().close();
    await scan.context().close();
    console.log(`game ${g + 1} (${locale}): ${code} everywhere`);
  }

  // a code that doesn't exist says so and lets you try again
  const lost = await open("/join", "pt-PT", phone);
  await lost.locator("form input").first().fill("IIII");
  await lost.locator("form input").last().fill("Lost");
  await lost.locator('form button[type="submit"]').click();
  is(await lost.getByRole("alert").filter({ hasText: /TV/ }).innerText(), "Sala não encontrada. Confirma o código na TV.", "message for a wrong code");
  console.log(`ALL ${checks} JOIN CHECKS PASSED`);
} catch (e) {
  failed = e;
} finally {
  await browser.close();
  site.kill();
  api.close();
  api.closeAllConnections();
  await db.end();
}
if (failed) {
  console.error("JOIN TEST FAILED:", failed.message);
  process.exit(1);
}
