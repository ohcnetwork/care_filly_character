/// <reference lib="dom" />
/** Run `npm run build:demo`, then `tsx scripts/illustrations.mts [outputDir]`. */
import { existsSync } from "node:fs";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fillyLooks, renderFillySvg } from "../src/illustration/index";
import { launchBrowser, ROOT } from "./harness.mjs";

const source = path.join(ROOT, "dist-playground", "filly-playground.html");
const out = path.resolve(process.argv[2] ?? path.join(ROOT, "output", "Filly-Studio"));
const studio = path.join(out, "Studio.html");

if (!existsSync(source)) throw new Error("Run npm run build:demo before exporting illustrations.");
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ offline: true });
  await page.goto(pathToFileURL(source).href);
  await page.locator(".art-figure img").first().waitFor({ state: "visible", timeout: 10_000 });
  await page.goto("about:blank");

  for (const folder of ["SVG", "PNG", "Animated"]) await mkdir(path.join(out, folder), { recursive: true });
  await copyFile(source, studio);
  await copyFile(path.join(ROOT, "screenshots", "filly-backwaters.png"), path.join(out, "Backwaters.png"));
  for (const look of fillyLooks) {
    const svg = renderFillySvg({ look });
    // Decode the standalone document in a clean page, independent of Studio CSS.
    const png = await page.evaluate(async ({ svg, look }) => {
      const image = new Image();
      image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1600;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const clear = pixels.some((v, i) => i % 4 === 3 && v === 0);
      const painted = pixels.some((v, i) => i % 4 === 3 && v > 0);
      if (!clear || !painted) throw new Error(`Expected transparent artwork for ${look}`);
      return canvas.toDataURL("image/png").split(",")[1];
    }, { svg, look });

    await writeFile(path.join(out, "SVG", `filly-${look}.svg`), svg);
    await writeFile(path.join(out, "Animated", `filly-${look}.svg`), renderFillySvg({ look, motion: true }));
    await writeFile(path.join(out, "PNG", `filly-${look}.png`), Buffer.from(png, "base64"));
  }
  await writeFile(path.join(out, "SVG", "filly-avatar.svg"), renderFillySvg({ portrait: true }));

  // Place the same vectors on warm paper for a quick visual check of the whole set.
  const board = fillyLooks.map((look) =>
    `<div class="${look}">${renderFillySvg({ look })}</div>`
  ).join("");
  await page.setViewportSize({ width: 1600, height: 48 + 512 * Math.ceil(fillyLooks.length / 3) });
  await page.setContent(`<!doctype html><style>
    body { margin: 24px 32px; display: grid; grid-template-columns: repeat(3, 1fr); background: #fff6df }
    div { position: relative; height: 512px }
    div::before { content:""; position:absolute; inset: 462px 135px auto; height: 22px; border-radius: 50%; background:#bed1ad }
    .coder::before { inset: 468px 124px auto }
    .onam::before { transform: translateX(-17px) }
    .orbit::before { inset: 477px 158px auto; opacity:.66 }
    svg { position: relative }
  </style>${board}`);
  await page.screenshot({ path: path.join(out, "Lineup.png") });
  console.log(`Saved ${studio}, the lineup and ${fillyLooks.length} sets of assets.`);
} finally {
  await browser.close();
}
