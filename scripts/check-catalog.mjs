// 上架新工具/遊戲後跑：node scripts/check-catalog.mjs
// 驗證目錄資料：id/href 不重複、分類存在、頁面存在、免費/付費/會員欄位合法、sitemap 有收錄。
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sandbox = { window: {}, document: { querySelectorAll: () => [], querySelector: () => null } };
vm.runInNewContext(readFileSync(join(root, "assets/catalog.js"), "utf8"), sandbox);
const { categories, items } = sandbox.window.UR_CATALOG;
const cats = new Set(categories.map(c => c.id));
const PRICING = new Set(["free", "freemium", "paid"]);
const ACCESS = new Set(["public", "member", "pro"]);
const PERIOD = new Set(["month", "year", "once"]);
const STATUS = new Set(["live", "beta", "coming_soon"]);
const ICONS = new Set(["merge", "split", "image", "snake", "memory", "reaction", "generic"]);
const seen = new Set(), seenHref = new Set(); let bad = 0;
const sitemap = existsSync(join(root, "sitemap.xml")) ? readFileSync(join(root, "sitemap.xml"), "utf8") : "";
if (!sitemap) { console.error("缺 sitemap.xml，先跑 node scripts/build-seo.mjs"); bad++; }
for (const it of items) {
  if (seen.has(it.id)) { console.error("重複 id:", it.id); bad++; }
  seen.add(it.id);
  if (seenHref.has(it.href)) { console.error("重複 href:", it.href); bad++; }
  seenHref.add(it.href);
  if (!cats.has(it.cat)) { console.error("分類不存在:", it.id, it.cat); bad++; }
  if (!existsSync(join(root, it.href, "index.html"))) { console.error("頁面不存在:", it.id, it.href); bad++; }
  for (const f of ["title", "desc", "href", "added"]) if (!it[f]) { console.error("缺欄位", f, it.id); bad++; }
  // 免費/付費/會員欄位
  if (!PRICING.has(it.pricing)) { console.error("pricing 不合法（free/freemium/paid）:", it.id, it.pricing); bad++; }
  if (!ACCESS.has(it.access)) { console.error("access 不合法（public/member/pro）:", it.id, it.access); bad++; }
  if (it.pricing === "free" && it.price) { console.error("免費項目 price 應為 null:", it.id); bad++; }
  if (it.pricing === "paid" && !it.price) { console.error("付費項目缺 price {amount,currency,period}:", it.id); bad++; }
  if (it.price && (!(it.price.amount > 0) || !it.price.currency || !PERIOD.has(it.price.period))) {
    console.error("price 格式不對 {amount>0,currency,period:month/year/once}:", it.id, it.price); bad++;
  }
  if (it.access === "pro" && it.pricing === "free") { console.error("付費會員限定不能是免費 pricing:", it.id); bad++; }
  // 預留欄位：圖示/熱門/狀態/權限/額度/試用/金流代號
  if (!ICONS.has(it.icon)) { console.error("icon 不合法:", it.id, it.icon); bad++; }
  if (typeof it.hot !== "boolean") { console.error("hot 應為 boolean:", it.id); bad++; }
  if (!STATUS.has(it.status)) { console.error("status 不合法（live/beta/coming_soon）:", it.id, it.status); bad++; }
  if (!(it.entitlement === null || (typeof it.entitlement === "string" && it.entitlement))) { console.error("entitlement 應為 null 或字串:", it.id); bad++; }
  if (!it.limits || ["free","member","pro"].some(k => !(k in it.limits) || !(it.limits[k] === null || typeof it.limits[k] === "string"))) { console.error("limits 應為 {free,member,pro} 字串或 null:", it.id); bad++; }
  if (!Number.isInteger(it.trialDays) || it.trialDays < 0) { console.error("trialDays 應為非負整數:", it.id); bad++; }
  if (!(it.checkoutProductId === null || (typeof it.checkoutProductId === "string" && it.checkoutProductId))) { console.error("checkoutProductId 應為 null 或字串:", it.id); bad++; }
  if (it.access === "pro" && !it.entitlement) { console.error("pro 項目須填 entitlement 權限代號:", it.id); bad++; }
  if (sitemap && !sitemap.includes("/" + it.href + "<")) { console.error("sitemap 未收錄（重跑 build-seo）:", it.href); bad++; }
}
const byCat = {}, byPricing = {};
items.forEach(it => { byCat[it.cat] = (byCat[it.cat] || 0) + 1; byPricing[it.pricing] = (byPricing[it.pricing] || 0) + 1; });
console.log(`共 ${items.length} 項`, byCat, byPricing);
if (bad) { console.error(`檢查失敗 ${bad} 項`); process.exit(1); }
console.log("目錄檢查通過");
