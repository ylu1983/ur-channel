/* ur-channel 目錄資料：新增工具/遊戲只要在 items 加一筆，首頁、分類頁、搜尋、相關推薦自動更新。
   href 用站根相對路徑（不加開頭 /），例如 "pdf/merge/"、"image/resize/"。
   分類先定義在 categories；沒有項目的分類不會出現在篩選列，上架第一項後自動出現。
   免費/付費/會員欄位（每筆必填，check-catalog 會驗）：
     pricing: "free" 免費 | "freemium" 免費＋付費功能 | "paid" 付費
     access:  "public" 免登入 | "member" 登入會員 | "pro" 付費會員
     price:   null（免費）| {amount:199, currency:"TWD", period:"month"|"year"|"once"}（paid 必填）
   目前全部 free/public/price:null；未來上付費工具只改這三欄，徽章與方案篩選自動生效，
   真正的登入/金流/權限檢查要在後端做，不能只靠前端欄位擋。
   預留欄位（每筆必填，check-catalog 會驗）：
     icon: 圖示代號（merge/split/image/snake/memory/reaction/generic）
     hot: true 顯示「熱門推薦」編輯標記（非使用量統計）| false
     status: "live" 已上架 | "beta" 測試中 | "coming_soon" 即將推出
     entitlement: null | 後端權限代號字串（例 "pro.batch-pdf"），前端不作權限判斷
     limits: {free,member,pro} 各方案額度說明字串或 null（null=未設定/不限，頁面須另行講明）
     trialDays: 0 無試用 | 正整數試用天數
     checkoutProductId: null | 金流產品代號字串（後端建置後填） */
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
    {id:"pdf-merge", title:"PDF 合併", desc:"多個 PDF 併成一個，可排序", href:"pdf/merge/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, icon:"merge", hot:true, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:1, added:"2026-12-29", tags:["合併","merge","多檔"], keywords:"pdf combine join 併檔"},
    {id:"pdf-split", title:"PDF 分割／擷取頁面", desc:"指定頁碼範圍輸出新檔", href:"pdf/split/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, icon:"split", hot:false, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:1, added:"2026-12-29", tags:["分割","擷取","頁碼"], keywords:"pdf split extract pages 拆分"},
    {id:"images-to-pdf", title:"圖片轉 PDF", desc:"JPG／PNG 多張排成一份 PDF", href:"pdf/images-to-pdf/", cat:"pdf", type:"tool", pricing:"free", access:"public", price:null, icon:"image", hot:true, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:1, added:"2026-12-29", tags:["圖片","JPG","PNG","轉檔"], keywords:"image jpg png to pdf 照片"},
    {id:"snake", title:"貪食蛇", desc:"鍵盤或觸控，吃越多越長", href:"games/snake/", cat:"games", type:"game", pricing:"free", access:"public", price:null, icon:"snake", hot:true, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:1, added:"2026-12-29", tags:["街機","經典"], keywords:"snake game"},
    {id:"memory", title:"記憶翻牌", desc:"配對八組圖案，比步數", href:"games/memory/", cat:"games", type:"game", pricing:"free", access:"public", price:null, icon:"memory", hot:false, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:0, added:"2026-12-29", tags:["記憶","配對"], keywords:"memory cards match"},
    {id:"reaction", title:"反應速度測試", desc:"變綠就點，看你幾毫秒", href:"games/reaction/", cat:"games", type:"game", pricing:"free", access:"public", price:null, icon:"reaction", hot:false, status:"live", entitlement:null, limits:{free:null,member:null,pro:null}, trialDays:0, checkoutProductId:null, featured:0, added:"2026-12-29", tags:["反應","毫秒"], keywords:"reaction speed test"}
  ]
};

(function(){
  var data = window.UR_CATALOG; if(!data) return;
  var catTitle = {}; data.categories.forEach(function(c){ catTitle[c.id]=c.title; });
  function esc(s){ return String(s).replace(/[&<>"']/g,function(m){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m];}); }
  var PRICING={free:"免費",freemium:"免費＋付費",paid:"付費"};
  var ACCESS={public:"",member:"會員",pro:"付費會員"};
  function planLabel(it){ return (PRICING[it.pricing]||"免費")+(ACCESS[it.access]?"・"+ACCESS[it.access]:""); }
  var ICONS={
    merge:'<rect x="3" y="4" width="8" height="12"/><rect x="13" y="4" width="8" height="12"/><path d="M11 20h2M8 16v4M16 16v4"/>',
    split:'<rect x="4" y="3" width="16" height="18"/><path d="M12 3v18M8 8h1M15 8h1M8 13h1M15 13h1"/>',
    image:'<rect x="3" y="5" width="18" height="14"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 3 3 3-3 5 5"/>',
    snake:'<path d="M4 18h9V9h7"/><circle cx="20" cy="6" r="1.6"/><path d="M4 14v4M8 18v-4"/>',
    memory:'<rect x="3" y="6" width="9" height="13"/><rect x="12" y="3" width="9" height="13"/><path d="M16.5 7v5M14 9.5h5"/>',
    reaction:'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M9 3h6M12 3v3"/>',
    generic:'<rect x="4" y="4" width="16" height="16"/><path d="M4 12h16M12 4v16"/>'
  };
  function icon(it){ return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(ICONS[it.icon]||ICONS.generic)+'</svg>'; }
  var STATUS={beta:"測試中",coming_soon:"即將推出"};
  function row(it, base){
    var paid=it.pricing&&it.pricing!=="free";
    return '<a class="row" href="'+esc(base+it.href)+'"><span class="t">'+icon(it)+esc(it.title)+
      (it.hot?'<span class="tag hot">熱門推薦</span>':"")+
      (STATUS[it.status]?'<span class="tag">'+STATUS[it.status]+'</span>':"")+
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
      '<label class="sortwrap">排序 <select class="sortsel"><option value="featured">推薦</option><option value="hot">熱門推薦</option><option value="new">最新上架</option><option value="name">名稱</option></select></label></div>'+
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
      var hay=(it.title+" "+it.desc+" "+(it.tags||[]).join(" ")+" "+(it.keywords||"")+" "+(catTitle[it.cat]||"")+" "+planLabel(it)+" "+(it.hot?"熱門推薦 熱門 hot":"")+" "+(STATUS[it.status]||"")).toLowerCase();
      return query.toLowerCase().split(/\s+/).every(function(w){ return hay.indexOf(w)>-1; });
    }
    function render(){
      var hits=pool.filter(matches);
      hits.sort(function(a,b){
        if(sort==="name") return a.title.localeCompare(b.title,"zh-Hant");
        if(sort==="hot") return (b.hot?1:0)-(a.hot?1:0) || (b.featured||0)-(a.featured||0) || a.title.localeCompare(b.title,"zh-Hant");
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
