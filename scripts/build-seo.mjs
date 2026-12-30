// 產生 sitemap.xml + robots.txt 的 Sitemap 行；給正式網域時一併寫 canonical / og:url / 絕對 og:image。
// 用法：node scripts/build-seo.mjs                 （網域未定：用 placeholder，只產 sitemap 骨架，不寫 canonical）
//       node scripts/build-seo.mjs https://你的網域  （或設環境變數 SITE_URL，或填 catalog.js 的 site.baseUrl）
// 新增工具/遊戲後：先在 catalog 加一筆，再跑這支，sitemap 自動包含新頁（200-400 項也一樣）。
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import vm from "node:vm";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = { window: {}, document: { querySelectorAll: () => [], querySelector: () => null } };
vm.runInNewContext(readFileSync(join(root, "assets/catalog.js"), "utf8"), sandbox);
const catalog = sandbox.window.UR_CATALOG;

const PLACEHOLDER = "https://ur-channel.example";
let base = (process.argv[2] || process.env.SITE_URL || catalog.site?.baseUrl || "").replace(/\/$/, "");
const isPlaceholder = !base;
if (isPlaceholder) base = PLACEHOLDER;
if (!/^https?:\/\/[^/]+$/.test(base)) { console.error("網域格式不對（要 https://example.com 這種、不要路徑）：", base); process.exit(1); }

// 靜態頁 + 目錄項目（分類頁只收有項目的分類，與篩選列一致）
const staticPages = [
  { path: "", file: "index.html", priority: "1.0", changefreq: "daily" },
  { path: "member/", file: "member/index.html", priority: "0.5", changefreq: "monthly" },
  { path: "contact/", file: "contact/index.html", priority: "0.5", changefreq: "monthly" },
  { path: "terms/", file: "terms/index.html", priority: "0.3", changefreq: "monthly" },
  { path: "privacy/", file: "privacy/index.html", priority: "0.3", changefreq: "monthly" },
];
const catsWithItems = new Set(catalog.items.map(i => i.cat));
for (const c of catalog.categories) {
  if (!catsWithItems.has(c.id)) continue;
  const file = `${c.id}/index.html`;
  if (existsSync(join(root, file)))
    staticPages.push({ path: `${c.id}/`, file, priority: "0.8", changefreq: "weekly" });
}
const pages = [
  ...staticPages,
  ...catalog.items.map(i => ({ path: i.href, file: `${i.href}index.html`, priority: "0.9", changefreq: "monthly", added: i.added })),
];

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const urls = pages.map(p => {
  const mtime = existsSync(join(root, p.file)) ? statSync(join(root, p.file)).mtime : new Date();
  const lastmod = (p.added && p.added > mtime.toISOString().slice(0, 10)) ? p.added : mtime.toISOString().slice(0, 10);
  return `  <url><loc>${esc(base + "/" + p.path)}</loc><lastmod>${lastmod}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority}</priority></url>`;
});
writeFileSync(join(root, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<!-- 由 scripts/build-seo.mjs 產生，勿手改。${isPlaceholder ? "網域是 placeholder，部署前用正式網域重跑。" : ""} -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
writeFileSync(join(root, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);

if (isPlaceholder) {
  console.log(`sitemap.xml 已產生（${pages.length} 頁，placeholder 網域 ${PLACEHOLDER}）`);
  console.log("部署前跑：node scripts/build-seo.mjs https://正式網域  → 同步寫 canonical/og:url/og:image");
} else {
  // 正式網域：每頁寫 canonical + og:url，og:image/twitter:image 改絕對網址
  for (const p of pages) {
    const fp = join(root, p.file);
    if (!existsSync(fp)) continue;
    let t = readFileSync(fp, "utf8");
    const url = `${base}/${p.path}`;
    t = t.replace(/<link rel="canonical"[^>]*>\n?/g, "").replace(/<meta property="og:url"[^>]*>\n?/g, "");
    t = t.replace('<link rel="stylesheet"',
      `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<link rel="stylesheet"`, 1);
    t = t.replace(/(property="og:image" content=")[^"]*"/, `$1${base}/assets/og.svg"`);
    t = t.replace(/(name="twitter:image" content=")[^"]*"/, `$1${base}/assets/og.svg"`);
    writeFileSync(fp, t);
  }
  console.log(`sitemap.xml 已產生（${pages.length} 頁，${base}），canonical/og 已寫入各頁`);
}
