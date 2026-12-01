import { build, context } from "esbuild";
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";
import { dirname, resolve } from "node:path";
const watch = process.argv.includes("--watch");
const manifest = JSON.parse(await readFile("manifest.json", "utf8"));
const pkg = JSON.parse(await readFile("package.json", "utf8"));
if (manifest.version !== pkg.version) throw new Error("Manifest/package version mismatch");
await rm("dist", { recursive: true, force: true });
await mkdir("dist/icons", { recursive: true });
function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const length = Buffer.alloc(4); length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}
function icon(size) {
  const header = Buffer.alloc(13); header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6;
  const raw = Buffer.alloc(size * (1 + size * 4));
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + .5) / size, v = (y + .5) / size;
    const box = u >= .22 && u <= .78 && v >= .32 && v <= .78;
    const lid = u >= .16 && u <= .84 && v >= .22 && v <= .39;
    const slot = u >= .40 && u <= .60 && v >= .48 && v <= .55;
    const rgba = slot ? [38, 64, 89, 255] : box || lid ? [234, 240, 247, 255] : [38, 64, 89, 255];
    raw.set(rgba, y * (size * 4 + 1) + 1 + x * 4);
  }
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",header),chunk("IDAT",deflateSync(raw)),chunk("IEND",Buffer.alloc(0))]);
}
for (const size of [16,32,48,128]) await writeFile("dist/icons/icon-" + size + ".png", icon(size));
const copies = [["manifest.json","dist/manifest.json"],["src/popup/index.html","dist/popup.html"],["src/popup/style.css","dist/popup.css"],["src/content/style.css","dist/content.css"]];
const config = {
  entryPoints: { content: "src/content/index.ts", popup: "src/popup/index.ts" },
  bundle: true, format: "iife", target: "chrome116", outdir: "dist", logLevel: "info",
  plugins: [{ name: "static-assets", setup(api) {
    api.onStart(async () => { for (const [src,dst] of copies) await cp(src,dst); });
    api.onLoad({filter: /index\.ts$/}, async args => ({contents: await readFile(args.path,"utf8"), loader:"ts", resolveDir: dirname(args.path), watchFiles: copies.map(([src]) => resolve(src))}));
  }}]
};
if (watch) { const ctx = await context(config); await ctx.watch(); }
else await build(config);
