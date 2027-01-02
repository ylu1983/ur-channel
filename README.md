# ur-channel（靜態站，GitHub Pages）

純靜態 HTML/CSS/JS，無建置步驟、不用 Astro。正式站 https://ur-channel.com.cfd/ ，repo ylu1983/ur-channel（GitHub Pages，CNAME 保留）。

## 內容
- `/` 首頁目錄、`/pdf/`、`/games/` 分類頁
- PDF 合併 `/pdf/merge/`、分割擷取 `/pdf/split/`、圖片轉 PDF `/pdf/images-to-pdf/`
  - pdf-lib 1.17.1 固定版本放站內 `assets/vendor/`（含 LICENSE），不走 CDN
  - 檔案全程在瀏覽器本機處理、不上傳，頁面已講明；頁面無任何外部資源請求
- 貪食蛇 `/games/snake/`（鍵盤/WASD/滑動/觸控鈕）、記憶翻牌 `/games/memory/`、反應測試 `/games/reaction/`
  - 最高分存 localStorage，手機可玩
- 設計：紙白墨黑＋印章紅單一訊號色、目錄式列版、無漸層無卡片牆；每頁獨立 title/description/OG

## 驗證（2026-12-29）
- 全部內部連結檢查通過、每頁 JS 語法檢查通過、無外部資源引用
- pdf-lib 實測：2+3 頁合併=5 頁、擷取 3 頁、PNG 嵌入產出 PDF 正常
- 本機靜態伺服器逐頁 200
- 未做：真實瀏覽器點擊實測（拖放/下載/手機觸控）
- avoid-ai-design 已手動安裝（commit 4be4bd5，v0.7.0，skill search 可找到）並掃描：初掃 P1 12（SD1 奶油底、K4 彩色側條、K7×10 無 focus），已改純白紙面＋中性灰線、.note 改全框、site.css 加 :focus-visible（HTML 以 ignore-file 註明共用 CSS，掃描器不追連結 CSS）；重掃 11 檔 0 findings，exit 0

## 可擴充目錄（2026-12-29 改造，目標 200-400 項）
- 頂部導覽：全部目錄／PDF 工具／小遊戲／聯絡我們（`/contact/`，capitalur@gmail.com＋複製信箱）；首頁輕 banner（標題＋一句話＋統計），工具目錄直接接在下方，不做大 hero
- 資料驅動：`assets/catalog.js` 是唯一目錄來源（categories＋items）。首頁搜尋（標題/說明/標籤/英文別名）、分類篩選列（只顯示有項目的分類，含數量）、排序（推薦/最新/名稱）、分批顯示（每批 60，「顯示更多」）全部由它渲染；分類頁共用同一渲染器；工具頁底部相關推薦自動產生
- 分類規劃：pdf／image／text／calc／dev／life／games，空分類不上篩選列，上架第一項自動出現
- 新增流程見 `templates/tool-page.html.txt`：複製頁面→改內容→catalog 加一筆→`node scripts/check-catalog.mjs`（驗 id 唯一、分類、頁面存在）
- 驗證：400 項合成資料模擬，首屏渲染 60、顯示更多→120、關鍵字搜尋命中 1、無結果顯示空狀態；內部連結全通、inline JS 語法全通、本機伺服器各頁 200；avoid-ai-design 掃描 14 檔 0 findings

## 免費/付費/會員預留＋SEO（2026-12-29）
- catalog 每筆必填 `pricing`(free/freemium/paid)、`access`(public/member/pro)、`price`(null 或 {amount,currency,period})；目前 6 項全 free/public。目錄列顯示方案徽章，工具列有方案篩選（全部/免費可用/含付費/會員限定），搜尋也吃「免費/付費/會員」
- `/member/` 會員與方案頁：講明目前全免費免登入、會員/付費規劃中未開放、不先扣款；全站導覽已加「會員」。真正登入/金流/權限須後端驗，前端欄位只是標示
- SEO：每頁 title（工具/遊戲頁補 ｜ur-channel）/description/OG（site_name/locale/image）/Twitter card/robots（404 noindex）/theme-color/favicon（assets/favicon.svg）/JSON-LD（WebSite、CollectionPage、WebApplication、VideoGame，offers 目前 NT$0）；分享圖 assets/og.svg 1200×630（內嵌原 og.png）
- sitemap：`node scripts/build-seo.mjs` 產 sitemap.xml（11 頁）＋robots.txt Sitemap 行。正式網域 https://ur-channel.com.cfd 已填 catalog site.baseUrl 並重跑 build-seo，canonical/og:url/絕對 og:image 已寫入
- check-catalog 新增驗證：pricing/access/price 合法性、付費必有 price、pro 不能 free、href 不重複、sitemap 有收錄每項
- 驗證：check-catalog 通過（6 項全 free）、JSON-LD 全可解析、內部連結全通、本機伺服器各頁與 sitemap/robots/og/favicon 皆 200、正式網域模式在副本實測 canonical 注入正常；avoid-ai-design 掃描 16 檔 0 findings，exit 0

## 品牌互連／會員比較候補／預留欄位（2026-12-30，未 push，等確認）
- 全站頁首品牌列＋頁尾互連 URICH 入口（http://urich.com.cfd/）、會員方案、條款/隱私草案、聯絡我們；首頁標明 ur-channel 是 URICH 集團工具站
- `/member/` 改三層方案比較表（免費／免費會員／Pro，含價格與狀態列）＋候補：選方案後以 mailto 開啟使用者郵件程式寄 capitalur@gmail.com，本站不收集名單、無假登入；現 6 項維持免費
- catalog 每筆新增預留欄位 icon/hot/status(live/beta/coming_soon)/entitlement/limits{free,member,pro}/trialDays/checkoutProductId，check-catalog 全驗（pro 須填 entitlement）；目錄列顯示 SVG 圖示（非 emoji）與「熱門推薦」編輯標記（非使用量統計，PDF 合併/圖片轉 PDF/貪食蛇），排序新增「熱門推薦」，搜尋吃「熱門」
- 新增 `/terms/` 使用條款（草案，含退費原則）與 `/privacy/` 隱私政策（草案），頁面明示未定版生效；build-seo 已收錄 sitemap
- 真正會員/收費仍須後端（帳號、金流 webhook、權限檢查），前端欄位只是標示


## 四站統一導覽與數字條（2026-12-30）

全站頁首依序連結 URICH、UR Capital、ur-channel、ur-ai；數字條為「每日日報／每週週報／YouTube 日更／119項免費工具免註冊」（2027-01-01 依奶妹指示改為 119 項）。

## 首頁站級 FAQ（2026-12-31，本機完成、未 push）
- 首頁目錄下方新增 6 題站級 FAQ：站台定位、註冊/付費、檔案不上傳、手機使用、找不到工具、遊戲紀錄儲存；用原生 `details/summary`，無需 JavaScript 也可展開
- 同步加入 FAQPage JSON-LD，問答文字與頁面可見內容一致；會員/Pro 明示規劃中未開放、不先扣款，現有項目維持免費
