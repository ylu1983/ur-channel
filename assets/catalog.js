/* ur-channel 目錄資料：新增工具/遊戲只要在 items 加一筆，首頁、分類頁、搜尋、相關推薦自動更新。
   href 用站根相對路徑（不加開頭 /），例如 "pdf/merge/"、"image/resize/"。
   分類先定義在 categories；沒有項目的分類不會出現在篩選列，上架第一項後自動出現。
   免費/付費/會員欄位（每筆必填，check-catalog 會驗）：
     pricing: "free" 免費 | "freemium" 免費＋付費功能 | "paid" 付費
     access:  "public" 免登入 | "member" 登入會員 | "pro" 付費會員
     price:   null（免費）| {amount:199, currency:"TWD", period:"month"|"year"|"once"}（paid 必填）
   目前全部 free/public/price:null；未來上付費工具只改這三欄，徽章與方案篩選自動生效，
   真正的登入/金流/權限檢查要在後端做，不能只靠前端欄位擋。 */
window.UR_CATALOG = {
  /* 部署定案後填正式網域（結尾不加 /），再跑 node scripts/build-seo.mjs 產生 sitemap/canonical */
  site: {name:"ur-channel", baseUrl:"https://ur-channel.com.cfd", locale:"zh-Hant", currency:"TWD"},
  categories: [
    {id:"pdf",   title:"PDF 工具",   desc:"合併、分割、轉檔，檔案在本機處理"},
    {id:"image", title:"圖片工具",   desc:"壓縮、裁切、轉格式"},
    {id:"text",  title:"文字工具",   desc:"字數、格式、編碼轉換"},
    {id:"calc",  title:"計算換算",   desc:"單位、日期、金額試算"},
    {id:"dev",   title:"開發工具",   desc:"JSON、編碼、產生器"},
    {id:"life",  title:"生活工具",   desc:"日常小工具"},
    {id:"games", title:"小遊戲",     desc:"打開就能玩，最高分存在你的裝置"}
  ],
  items: [
    {id:"pdf-merge", title:"PDF 合併", desc:"多個 PDF 併成一個，可排序", href:"pdf/merge/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, featured:1, added:"2026-12-29", tags:["合併","merge","多檔"], keywords:"pdf combine join 併檔"},
    {id:"pdf-split", title:"PDF 分割／擷取頁面", desc:"指定頁碼範圍輸出新檔", href:"pdf/split/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, featured:1, added:"2026-12-29", tags:["分割","擷取","頁碼"], keywords:"pdf split extract pages 拆分"},
    {id:"images-to-pdf", title:"圖片轉 PDF", desc:"JPG／PNG 多張排成一份 PDF", href:"pdf/images-to-pdf/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, featured:1, added:"2026-12-29", tags:["圖片","JPG","PNG","轉檔"], keywords:"image jpg png to pdf 照片"},
    {id:"snake", title:"貪食蛇", desc:"鍵盤或觸控，吃越多越長", href:"games/snake/", cat:"games", type:"game", pricing:"free", access:"public", price:null, featured:1, added:"2026-12-29", tags:["街機","經典"], keywords:"snake game"},
    {id:"memory", title:"記憶翻牌", desc:"配對八組圖案，比步數", href:"games/memory/", cat:"games", type:"game", pricing:"free", access:"public", price:null, featured:0, added:"2026-12-29", tags:["記憶","配對"], keywords:"memory cards match"},
    {id:"reaction", title:"反應速度測試", desc:"變綠就點，看你幾毫秒", href:"games/reaction/", cat:"games", type:"game", pricing:"free", access:"public", price:null, featured:0, added:"2026-12-29", tags:["反應","毫秒"], keywords:"reaction speed test"}
  ]
};

(function(){
  var data = window.UR_CATALOG; if(!data) return;
  var catTitle = {}; data.categories.forEach(function(c){ catTitle[c.id]=c.title; });
  function esc(s){ return String(s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];}); }
  var PRICING={free:"免費",freemium:"免費＋付費",paid:"付費"};
  var ACCESS={public:"",member:"會員",pro:"付費會員"};
  function planLabel(it){ return (PRICING[it.pricing]||"免費")+(ACCESS[it.access]?"・"+ACCESS[it.access]:""); }
  function row(it, base){
    var paid=it.pricing&&it.pricing!=="free";
    return '<a class="row" href="'+esc(base+it.href)+'"><span class="t">'+esc(it.title)+
      '<span class="tag">'+esc(catTitle[it.cat]||it.cat)+'</span>'+
      '<span class="tag plan'+(paid?" paid":"")+'">'+esc(planLabel(it))+'</span></span><span class="d">'+esc(it.desc)+'</span></a>';
  }
  /* 目錄（首頁 / 分類頁）：搜尋＋分類篩選＋排序＋分批顯示，項目到數百筆也不一次全渲染 */
  document.querySelectorAll("[data-catalog]").forEach(function(box){
    var base = box.getAttribute("data-base")||"", fixedCat = box.getAttribute("data-cat")||"";
    var PAGE = 60, shown = PAGE, activeCat = fixedCat, query = "", sort = "featured", plan = "";
    var pool = data.items.filter(function(it){ return !fixedCat || it.cat===fixedCat; });
    var counts = {}; pool.forEach(function(it){ counts[it.cat]=(counts[it.cat]||0)+1; });
    var chips = fixedCat ? "" : '<div class="chips" role="group" aria-label="分類篩選"><button type="button" class="chip on" data-chip="">全部 '+pool.length+'</button>'+
      data.categories.filter(function(c){return counts[c.id];}).map(function(c){
        return '<button type="button" class="chip" data-chip="'+c.id+'">'+esc(c.title)+' '+counts[c.id]+'</button>';}).join("")+'</div>';
    box.innerHTML =
      '<div class="toolbar"><label class="search"><span class="sr">搜尋工具與遊戲</span>'+
      '<input type="search" placeholder="搜尋：合併、翻牌、merge…" autocomplete="off"></label>'+
      '<label class="sortwrap">方案 <select class="plansel"><option value="">全部方案</option><option value="free">免費可用</option><option value="paid">含付費</option><option value="member">會員限定</option></select></label>'+
      '<label class="sortwrap">排序 <select class="sortsel"><option value="featured">推薦</option><option value="new">最新上架</option><option value="name">名稱</option></select></label></div>'+
      chips + '<p class="count" aria-live="polite"></p><div class="idx"></div>'+
      '<p class="empty" hidden>找不到符合的項目，換個關鍵字試試。</p>'+
      '<p class="morewrap" hidden><button type="button" class="ghost more">顯示更多</button></p>';
    var input=box.querySelector("input"), sel=box.querySelector(".sortsel"), plansel=box.querySelector(".plansel"), list=box.querySelector(".idx"),
        count=box.querySelector(".count"), empty=box.querySelector(".empty"),
        morewrap=box.querySelector(".morewrap"), more=box.querySelector(".more");
    function matches(it){
      if(activeCat && it.cat!==activeCat) return false;
      if(plan==="free" && it.pricing==="paid") return false;
      if(plan==="paid" && (!it.pricing || it.pricing==="free")) return false;
      if(plan==="member" && (!it.access || it.access==="public")) return false;
      if(!query) return true;
      var hay=(it.title+" "+it.desc+" "+(it.tags||[]).join(" ")+" "+(it.keywords||"")+" "+(catTitle[it.cat]||"")+" "+planLabel(it)).toLowerCase();
      return query.toLowerCase().split(/\s+/).every(function(w){ return hay.indexOf(w)>-1; });
    }
    function render(){
      var hits=pool.filter(matches);
      hits.sort(function(a,b){
        if(sort==="name") return a.title.localeCompare(b.title,"zh-Hant");
        if(sort==="new") return String(b.added||"").localeCompare(String(a.added||"")) || a.title.localeCompare(b.title,"zh-Hant");
        return (b.featured||0)-(a.featured||0) || a.title.localeCompare(b.title,"zh-Hant");
      });
      list.innerHTML=hits.slice(0,shown).map(function(it){return row(it,base);}).join("");
      count.textContent="共 "+hits.length+" 項"+(query||activeCat||plan?"（篩選中）":"");
      empty.hidden=hits.length>0;
      morewrap.hidden=hits.length<=shown;
      if(!morewrap.hidden) more.textContent="顯示更多（還有 "+(hits.length-shown)+" 項）";
    }
    input.addEventListener("input",function(){ query=input.value.trim(); shown=PAGE; render(); });
    sel.addEventListener("change",function(){ sort=sel.value; shown=PAGE; render(); });
    plansel.addEventListener("change",function(){ plan=plansel.value; shown=PAGE; render(); });
    box.querySelectorAll("[data-chip]").forEach(function(ch){
      ch.addEventListener("click",function(){
        activeCat=ch.getAttribute("data-chip"); shown=PAGE;
        box.querySelectorAll("[data-chip]").forEach(function(x){ x.classList.toggle("on",x===ch); });
        render();
      });
    });
    more.addEventListener("click",function(){ shown+=PAGE; render(); });
    render();
    var stat=document.querySelector("[data-catalog-count]");
    if(stat) stat.textContent=String(data.items.length);
  });
  /* 相關推薦：同分類優先，不足補其他分類；新增項目自動進推薦池 */
  document.querySelectorAll("[data-related]").forEach(function(box){
    var base=box.getAttribute("data-base")||"", selfId=box.getAttribute("data-related");
    var self=data.items.filter(function(it){return it.id===selfId;})[0]; if(!self) return;
    var same=data.items.filter(function(it){return it.id!==selfId && it.cat===self.cat;});
    var rest=data.items.filter(function(it){return it.id!==selfId && it.cat!==self.cat;});
    var picks=same.concat(rest).slice(0,4);
    if(!picks.length) return;
    box.innerHTML='<div class="sec">相關工具與遊戲</div><div class="idx">'+
      picks.map(function(it){return row(it,base);}).join("")+'</div>';
  });
})();
