import { chromium } from "playwright";
import { createServer } from "node:http";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const archiveRoot = path.resolve(process.argv[2] || "public/archive");
const publicRoot = path.resolve(archiveRoot, "..");
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(file));
    else if (entry.name === "newspaper.html" || entry.name === "cover.html") out.push(file);
  }
  return out;
}
const files = await walk(archiveRoot);
if (!files.length) throw new Error("Не найдены страницы newspaper.html или cover.html.");

const mime = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml",
  ".ttf": "font/ttf", ".woff": "font/woff", ".woff2": "font/woff2"
};
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
    const file = path.resolve(publicRoot, "." + pathname);
    if (file !== publicRoot && !file.startsWith(publicRoot + path.sep)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404).end("Not found");
  }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const browser = await chromium.launch({ headless: true });
try {
  for (const file of files) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 2200 }, deviceScaleFactor: 1 });
    const relative = path.relative(publicRoot, file).split(path.sep).join("/");
    await page.goto("http://127.0.0.1:" + port + "/" + relative, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => img.decode().catch(() => {})));
    });
    const result = await page.evaluate(async () => {
      const expectedFonts = ["RuslanDisplay", "Cormorant", "PTSerif"];
      const fonts = Object.fromEntries(await Promise.all(expectedFonts.map(async name => {
        const faces = await document.fonts.load('16px "' + name + '"', "Газета");
        const checked = document.fonts.check('16px "' + name + '"', "Газета");
        return [name, { loaded: faces.length > 0 && faces.every(face => face.status === "loaded") && checked, faces: faces.map(face => face.status) }];
      })));
      const brokenImages = [...document.images].filter(img => !img.complete || img.naturalWidth === 0).map(img => img.src);
      const contentBottom = Math.max(...[...document.querySelectorAll(".lead,.briefs,.news-grid,.ticker,.headline")].map(el => el.getBoundingClientRect().bottom));
      return { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, fonts, brokenImages, contentBottom };
    });
    if (result.width !== 1600 || result.height !== 2200) throw new Error(file + " имеет размер " + result.width + "×" + result.height + " вместо 1600×2200.");
    if (Object.values(result.fonts).some(font => !font.loaded)) throw new Error(file + " не загрузил все три кириллические гарнитуры: " + JSON.stringify(result.fonts));
    if (result.brokenImages.length) throw new Error(file + " содержит недоступные иллюстрации: " + result.brokenImages.join(", "));
    if (result.contentBottom > 2140) throw new Error(file + " переполнен по высоте: основной блок заканчивается на " + Math.round(result.contentBottom) + "px.");
    const kind = path.basename(file, ".html");
    const out = path.join(path.dirname(file), kind + ".png");
    await page.screenshot({ path: out, fullPage: true, animations: "disabled" });
    if ((await stat(out)).size < 100000) throw new Error(out + " пустой или неполный.");
    console.log("Собрано " + kind + ": " + out);
    await page.close();
  }
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
