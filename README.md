# ur-channel 第一版（靜態站，未部署）

純靜態 HTML/CSS/JS，無建置步驟、不用 Astro。把整個資料夾丟到任何靜態託管（Cloudflare Pages／GitHub Pages）即可，核過再上線上，本版未動線上站、未改 DNS。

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
- 未做：真實瀏覽器點擊實測（拖放/下載/手機觸控）、avoid-ai-design detect 掃描（skill 尚未安裝，規劃為手動安裝待核）
