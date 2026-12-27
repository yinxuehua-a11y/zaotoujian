const $ = (id) => document.getElementById(id);
const icons = {
  basket: "M3 10h18l-2 10H5zM7 10l4-7m6 7-4-7M9 14v2m6-2v2",
  date: "M4 5h16v16H4zM8 3v4m8-4v4M4 10h16m-12 5h2m4 0h2",
  heart: "M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  chef: "M6 15C0 14 1 6 7 6c1-5 9-5 10 0 6 0 7 8 1 9v6H6zM6 17h12",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  change:
    "M3 10a9 9 0 0 1 16-4l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 4l-2-3m0 6v-6h6",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  close: "M6 6l12 12M18 6 6 18",
  search: "M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
  copy: "M8 8h13v13H8zM16 5V3H3v13h2",
  pin: "M8 3h8M9 3v6l-4 5v1h14v-1l-4-5V3M12 15v6",
  undo: "m9 4-6 6 6 6M4 10h10a6 6 0 0 1 6 6v3",
  next: "m9 5 7 7-7 7",
  back: "m15 5-7 7 7 7",
  check: "m4 12 5 5L20 6",
  pause: "M8 5v14M16 5v14",
  play: "M7 4l12 8-12 8z",
  timer: "M20.5 14a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0M10 2h4M12 6V2M18 8l2-2M12 14l3-4",
};
function ico(key, size = 18, fill = false) {
  return (
    '<svg aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" stroke="currentColor" fill="' +
    (fill ? "currentColor" : "none") +
    '" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="' +
    icons[key] +
    '"/></svg>'
  );
}
const dialog = document.querySelector("dialog"),
  categories = ["荤菜", "素菜", "汤羹", "主食"],
  colors = ["#bb462a", "#658341", "#d08b24", "#9B6741"];
function read(k, d) {
  try {
    return JSON.parse(localStorage.getItem("zao:photos202612:" + k)) ?? d;
  } catch {
    return d;
  }
}
function write(k, v) {
  try {
    localStorage.setItem("zao:photos202612:" + k, JSON.stringify(v));
  } catch {
    message("无法保存到本机，关闭页面后记录会丢失");
  }
}
let toast;
function message(t) {
  clearTimeout(toast);
  $("toast").innerText = t;
  toast = setTimeout(() => ($("toast").innerText = ""), 2300);
}
const day = () => Math.floor((Date.now() + 28800000) / 86400000);
const firstDay = Date.UTC(2026, 11, 7) / 86400000;

const category = (id) =>
  [270,502,748].includes(id) ? 0 : id < 117
    ? [0, 1, 2, 0, 0, 1, 1, 2, 2, 0, 0, 1, 3][Math.floor(id / 9)]
    : recipes[id][10];
const tags =
  "咸鲜 酸甜 清淡 清淡 咸鲜 咸鲜 清淡 咸鲜 酸甜 清淡 清淡 咸鲜 清淡 咸鲜 清淡 咸鲜 清淡 清淡 清淡 酸甜 清淡 清淡 清淡 清淡 清淡 清甜 清淡".split(
    " ",
  );
tags.forEach((fl, i) => {
  recipes[i][8] = [0, 1, 2, 3, 4, 5, 7, 9, 13, 18, 23].includes(i)
    ? "上海菜"
    : [6, 10, 11, 14, 16, 22, 26].includes(i)
      ? "江浙菜"
      : "家常菜";
  recipes[i][9] = fl;
});
// The previous public catalogue used different IDs. Keep only name matches.
try {
  if (location.protocol !== "file:" && read("fav", null) === null) {
    const ids = JSON.parse(localStorage.getItem("zao:fav") || "[]");
    for (const k of ["guests", "taste", "withStaple"]) {
      const value = localStorage.getItem("zao:" + k);
      if (value !== null) write(k, JSON.parse(value));
    }
    write("fav", ids.map(id => previousIds[id]).filter(Number.isInteger));
  }
} catch {}
const flavors = ["清淡", "咸鲜", "酸甜", "香辣", "清甜"];
let taste = read("taste", "不限");
const firstNew=117;
const originals=recipes.map(r=>r[0]);
const week=read("planned",{}),planningUsed=new Set();
let weekChecks=read("weekChecked",[]),todayChecks=[],lastWeek=null;
function initialMenu(){
  if(Array.isArray(week[today])){
    withStaple=week[today].some(id=>category(id)===3);
    return week[today];
  }
  if(saved.day || taste!=="不限")return [];
  const firstTables=[[38,9,19],[86,11,20],[43,16,25],[81,58,22],[39,45,24],[91,55,21]];
  return firstTables[today%firstTables.length];
}
Object.assign(icons,{
  home:"M3 15a9 9 0 0 1 18 0M2 15h20M5 19h14M12 6V3M10 3h4",
  calendar:"M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 14h.2m5 0h.2M9 17h.2",
  shuffle:"M3 6h2c5 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2q3 0 5-4m4-5q2-3 4-3h3m-3-3 3 3-3 3",
  leaf:"M4 18C-2 6 12 6 20 3c1 10-1 20-13 16m-4 3 12-12",
  flame:"M12 22a8 8 0 0 0 7-12l-2 3C17 9 15 4 11 2c1 6-7 8-7 13a8 8 0 0 0 8 7ZM9 18q0-3 3-5 3 3 2 6",
  soup:"M2 12h20Q20 21 12 21T2 12M7 9c-3-2 2-4 0-6m5 6c-3-2 2-4 0-6m5 6c-3-2 2-4 0-6",
  spark:"M10 4q1 9 9 9-8 0-9 9-1-9-9-9 8 0 9-9M19 1v6m-3-3h6",
  right:"M4 12h16m-6-6 6 6-6 6",bolt:"M13 2 4 14h7l-1 8 10-13h-8z",
  adjust:"M4 7h5m4 0h7M4 17h9m4 0h3M9 5h4v4H9zM13 15h4v4h-4z",
  fridge:"M5 5q0-3 3-3h8q3 0 3 3v16H5zM5 10h14M8 5v2m0 6v3M8 21v1m8-1v1",
  down:"m6 9 6 6 6-6",cart:"M2 5h3l3 11h11l3-8H6M9 20h.1m9 0h.1",
});
function timeText(min){
  const hrs=Math.floor(min/60);
  if(min<90)return min+" 分钟";
  return hrs+" 小时"+(min%60 ? " "+min%60+" 分钟":"");
}
function dayText(d,long=false){
  const date=new Date(d*86400000);
  return (date.getUTCMonth()+1)+" 月 "+date.getUTCDate()+" 日"+(long?" · 周"+"日一二三四五六"[date.getUTCDay()]:"");
}
function options(label,items){
  return '<option value="">'+label+'</option>'+items.map(t=>'<option>'+t+'</option>').join("");
}

// Source recipes mix measures, ingredient group labels and a few preparation notes.
// Keep their measures separate from the base recipes, which are sized for two.
const headings = new Set((
  "勾芡 芡汁 丸子外层沾料 佐料 包子馅 鸡排沾料 排骨汆水 调料汁 番茄酱料 淋酱 开阳酱汁 鲜肉馅 蛋皮 " +
  "调味酱料 腌肉酱料 腌猪肉片料 香菇腌料 麻酱酱料 虾仁腌渍料 泰式树薯米线拌料 牛肉片腌料 滑嫩鲜肉馅 " +
  "馄饨汤配料 油淋酱料 鸡胸肉腌料 腌香菇料 腌猪肉料 丝瓜鲜肉馅 浸鸡冰水 面糊 腌鸡肉料 金针菇卷 " +
  "豆腐泡汆水 免揉发面饼 葱馅 油炸物酥脆面糊 竹笋处理 麻辣酱料 沙茶酱料 煮饭的水分 萝卜鲜肉馅 调味腌料 茄子饭 " +
  "蜂蜜芥末葱酱 葱酱"
).split(" "));
const corrections = {
  "米酒1大匙盐1茶匙": ["米酒1大匙", "盐1茶匙"],
  "糖1茶匙水2大匙": ["糖1茶匙", "水2大匙"],
  "米酒/1茶匙": ["米酒1茶匙"], "米酒各1茶匙": ["米酒1茶匙"],
  "盐、白胡椒粉、米酒1大匙": ["盐", "白胡椒粉", "米酒1大匙"],
  "白胡椒[粉": ["白胡椒粉"], "水1000毫升c": ["水1000毫升"],
  "盐1/2t": ["盐1/2茶匙"], "黑胡椒1/8t": ["黑胡椒1/8茶匙"],
  "绿色": [], "红色": [], "黄色彩椒各30克": ["绿彩椒30克", "红彩椒30克", "黄彩椒30克"],
  "式各样丸子": ["丸子"], "半只烧鸭": ["烧鸭半只"], "半只鸡切块": ["鸡半只"],
  "盐及黑胡椒": ["盐", "黑胡椒"], "盐及粗粒黑胡椒粉": ["盐", "粗粒黑胡椒粉"],
  "黄油和植物油": ["黄油", "植物油"], "蛋黄酱及番茄酱": ["蛋黄酱", "番茄酱"],
};
const prepNotes = new Set("且不需要泡温水 洒上面粉仔细搓揉将黏液洗去 捞起 在尾部划上十字痕迹 米加盐和油 只将籽惕除 石磨 腌渍出水 煮白切鸡腿".split(" "));
const isWater = name => /^(?:[冷温热沸清冰]?开?|冰冻开|煮土豆)水$/.test(name);
const isSeasoning = name => /(?:盐|醋|油|糖|酱|酱油膏|酒|生抽|老抽|胡椒粒?|花椒粒?|八角|桂皮|香叶|淀粉水?|味醂|孜然|蜂蜜|豆豉|烤料|香料|卤料包|(?:辣椒|胡椒|孜然|花椒|姜|五香|咖喱|鸡|黑椒|蒜|洋葱)粉)$/.test(name)
  && !/(?:奶油|黄油|啤酒|红酒|葡萄酒|果酱|甜玉米酱)$/.test(name);
function sourceRows(r) {
  const rows = [];
  let group = "";
  for (const text of r[11].flatMap(s => corrections[s] || [s])) {
    if (prepNotes.has(text)) continue;
    if (text.startsWith("【") || headings.has(text) ||
        (r[0] === "葱开拌面" && text === "葱油") || (r[0] === "麻辣口水鸡" && text === "白切鸡腿") ||
        (r[0] === "葱油鸡" && text === "蒸鸡") || (r[0] === "蕉叶糯米红豆粽" && ["糯米饭","奶油红豆馅"].includes(text))) {
      group = text.replace(/[【】]/g, "");
      continue;
    }
    const [,name,measure] = text.match(/^(.+?)((?:\d|[一三半几]小?[把盒只片个颗条块匙段]).*|少些|切小段|剁碎|)$/);
    rows.push({ name, measure, group, seasoning: isSeasoning(name) });
    group = "";
  }
  return rows;
}
const foods = recipes.map((r,id) => id < firstNew
  ? [4,5].flatMap(k => parse(r[k]).map(x => ({...x, seasoning:k === 5})))
  : sourceRows(r));
editions.forEach((u,i)=>{
  const r=recipes[i];
  r[0]=u.name;
  r[1]=u.minutes;
  if(u.steps)r[6]=u.steps.join("|");
  if(u.flavor && flavors.includes(u.flavor))r[9]=u.flavor;
  if(!flavors.includes(r[9])){
    r[9]=/辣|麻婆|水煮/.test(r[0])?"香辣":/糖醋|柠檬|酸甜|话梅/.test(r[0])?"酸甜":
      /糖水|甜汤|红豆|蜜汁/.test(r[0])?"清甜":/蒸|白灼|清炒|清炖/.test(r[0])?"清淡":"咸鲜";
  }
  for(const text of u.add||[]){
    if(i<firstNew&&/^\D+\d+\D+$/.test(text)){
      const x=parse(text)[0];
      foods[i].push({...x,seasoning:isSeasoning(x.name)});
    }else foods[i].push(...sourceRows({11:[text]}));
  }
});

const mainFoods = foods.map((rows, id) => {
  const title = recipes[id][0];
  const names = rows.filter(x => !x.seasoning && !isWater(x.name) &&
    !/^(?:小?葱|老?姜|大?蒜|葱[花白段丝]|姜[片丝末]|蒜[蓉末瓣]|干辣椒|红辣椒|小米椒)$/.test(x.name))
    .map(x => x.name.replace(/^(?:切块|带骨|去骨|干燥|新鲜)/, ""));
  function priority(name) {
    if (title.includes(name)) return 2;
    return /[虾肉猪牛鸡鸭鱼排骨]/.test(name) && [...name].some(c => "虾肉猪牛鸡鸭鱼排骨".includes(c) && title.includes(c)) ? 1 : 0;
  }
  return [...new Set(names)].sort((a,b) => priority(b) - priority(a)).slice(0,2);
});
let withStaple = read("withStaple", false);
const sets = categories
  .map((_, k) => k)
  .map((k) => recipes.map((r, i) => i).filter((i) => category(i) === k));
let today = day(), saved = read("menu", {}), guests = read("guests", 2);
const historyByDay = read("history", {});
function rememberDay(record) {
  if (record.day < today && Array.isArray(record.ids)) historyByDay[record.day] = record.ids;
  for (const date of Object.keys(historyByDay)) {
    if (+date < today - 7 || +date >= today) delete historyByDay[date];
  }
  write("history", historyByDay);
  return new Set(Object.values(historyByDay).flat());
}
let recent = rememberDay(saved);
let skipped = [], previous = null, pendingOnly = false;
const sameDay = saved.day === today && Array.isArray(saved.ids);
let pins = sameDay ? (saved.pins || []).filter(i => saved.ids.includes(i)) : [];
function rememberMenu() {
  previous = { ids: [...menu], pins: [...pins], checked: [...(tab===3?todayChecks:checked)], guests, taste, withStaple };
  skipped = [...skipped, ...menu].slice(-40);
}
function candidates(k, other, excluded = [], quick = false) {
  let list = sets[k].filter(i => !other.includes(i) && !excluded.includes(i) &&
    (!quick || (recipes[i][1] > 0 && recipes[i][1] <= 30)));
  const unique = list.filter(id=>!planningUsed.has(id));
  if (unique.length) list = unique;
  let preferred = taste==="不限" ? [] : list.filter((i) => recipes[i][9] === taste);
  if (preferred.length) list = preferred;
  else if (taste !== "不限") {
    const mild = list.filter((i) => recipes[i][9] !== "香辣");
    if (mild.length) list = mild;
  }
  const fresh = list.filter(i => !recent.has(i));
  if (fresh.length) list = fresh;
  const unseen = list.filter(i => !skipped.includes(i));
  if (unseen.length) list = unseen;
  const used = new Set(other.flatMap(i => mainFoods[i]));
  const diff = list.filter(i => !mainFoods[i].some(name => used.has(name)));
  return diff.length ? diff : list;
}
// Alternate meat and vegetables. Soup counts as a dish, staple is optional.
function menuFor(d, keep = [], shuffle = false, quick = false) {
  const slots = Array.from({length: Math.max(2, guests)}, (_, i) => i % 2);
  if (guests >= 2) slots.push(2);
  else {
    const sides = keep.filter(id => recipes[id] && [1,2].includes(category(id)));
    const side = sides.find(id => pins.includes(id)) ?? sides[0];
    if (side !== undefined && (!shuffle || pins.includes(side))) slots[1] = category(side);
  }
  if (withStaple) slots.push(3);
  const pools = categories.map((_, k) =>
    [...new Set(keep)].filter(id => Number.isInteger(id) && recipes[id] && category(id) === k)
  );
  const ids = slots.map((k, index) => {
    if (shuffle) return pins.includes(keep[index]) ? keep[index] : undefined;
    const pool = pools[k];
    const capacity = slots.filter(slot => slot === k).length;
    if (pool.length > capacity) pool.sort((a,b) => Number(pins.includes(b)) - Number(pins.includes(a)));
    return pool.shift();
  });
  const n = d - firstDay;
  slots.forEach((k, i) => {
    if (ids[i] !== undefined) return;
    const choices = candidates(k, ids.filter(Number.isInteger), shuffle ? keep : [], quick);
    if (!choices.length) {
      ids[i] = keep[i];
      return;
    }
    if (shuffle) {
      ids[i] = choices[Math.floor(Math.random() * choices.length)];
      return;
    }
    let start =
      k === 1 ? choices.indexOf(55) : k === 2 ? choices.indexOf(19) : 0;
    let pos =
      (Math.max(0, start) +
        n * (choices.length > 9 ? [11, 7, 13, 5][k] : 1) +
        Math.floor(n / 27) * (k + 1)) %
      choices.length;
    ids[i] = choices[(pos + choices.length) % choices.length];
  });
  return ids;
}
let menu = menuFor(today, sameDay ? saved.ids : initialMenu()),
  fav = read("fav", []),
  checked = saved.day === today ? read("checked", []) : [],
  tab = 0,
  filter = 0,
  visibleLimit = 24,
  current = null;
function persist() {
  pins = pins.filter(id => menu.includes(id));
  write("menu", { day: today, ids: menu, pins });
  write("taste", taste);
  write("withStaple", withStaple);
  if(tab===3){weekChecks=checked;write("weekChecked",checked);write("checked",todayChecks)}else write("checked",checked);
  write("guests", guests);
  write("fav", fav);
}
function members() {
  return (
    '<button aria-label="减少人数" data-action="less" ' +
    (guests <= 1 ? "disabled" : "") +
    ">" +
    ico("minus", 17) +
    "</button><strong>" +
    guests +
    ' 人份</strong><button aria-label="增加人数" data-action="more" ' +
    (guests >= 8 ? "disabled" : "") +
    ">" +
    ico("plus", 17) +
    "</button>"
  );
}
const stars=[
 [31,"鲜麻微辣，滚油一浇，藤椒香就醒了。","川味新做"],
 [53,"蒸软再煎，让每一块茄子都裹满鱼香汁。","少油巧做"],
 [27,"一口橙香，一口酥脆，酸甜里带点辣。","果香入菜"],
 [25,"玉米和胡萝卜慢慢煨，留一锅自然清甜。","暖汤慢炖"]
];
let spotlight=(today+2)%stars.length,collection=0;
const featuredIds=stars.map(x=>x[0]);
function photoAsset(id){
  if([1,30,47,100].includes(id))return;
  return (id<firstNew?sourceRecipes:dishPhotos)[originals[id]]?.[0];
}
function photo(id,lazy=false){
  const file=photoAsset(id);
  if(file)return `<img ${lazy?'loading="lazy" ':''}src="${file}" alt="${recipes[id][0]}" decoding="async">`;
  const pos = (id % 3) * 50 + "% " + Math.floor((id % 9) / 3) * 50 + "%";
  return `<span aria-label="${recipes[id][0]}" role="img" class="photo f${Math.floor(id/9)}" style="background-position:${pos}"></span>`;
}
function metadata(id){
  const r=recipes[id];
  return ico("clock",16)+"约 "+timeText(r[1])+"<i></i>"+r[9]+"<i></i>"+stepsFor(id).length+" 步";
}
function favorite(id){
  const liked=fav.includes(id);
  return `<button class="heart ${liked?'liked':''}" aria-pressed="${liked}" data-fav="${id}" aria-label="${liked?'取消收藏':'收藏'}${recipes[id][0]}">${ico("heart",20,liked)}</button>`;
}
function feature(){
  const [id,desc,kind]=stars[spotlight],r=recipes[id];
  $("feature").innerHTML=`<button class="featurePic" data-open="${id}" aria-label="查看${r[0]}">${photo(id)}</button>
    <div class="featureCopy">
      <div class="eyebrow">${ico('spark',19)} 今日灵感 <span></span> ${kind}</div>
      <h2>${r[0]}</h2>
      <p>${desc}</p>
      <div class="featureButtons">
        <button data-open="${id}">查看做法 ${ico('right',17)}</button>
        ${favorite(id)}
      </div>
    </div>
    <div class="carousel">
      <span>0${spotlight+1} <em>/ 04</em></span>
      <button aria-label="上一道灵感" data-slide="-1">${ico('back')}</button>
      <button aria-label="下一道灵感" data-slide="1">${ico('next')}</button>
    </div>`;
}
function card(id,n=0){
  const title=recipes[id][0],k=category(id),pinned=pins.includes(id);
  return `<article class="card">
    <button class="cover" data-open="${id}" aria-label="查看${title}做法">${photo(id,!!tab&&n>5)}
      <span class="badge b${k}">${ico(["flame","leaf","soup","home"][k],15)}${categories[k]}</span>
    </button>${favorite(id)}
    <div class="body">
      <h2><button class="${tab?'tutorial':'dishTitle'}" data-open="${id}">${title}</button></h2>
      <div class="meta">${metadata(id)}</div>
      <div class="cardActions">
       ${tab ? "" :
       `<button class="pin" data-pin="${id}" aria-pressed="${pinned}" aria-label="${pinned?"取消保留":"保留"}${title}">${ico("pin",16,pinned)}${pinned?"已保留":"保留"}</button>
        ${!pinned ? `<button class="swap" data-swap="${menu.indexOf(id)}" aria-label="更换${title}">${ico("change",16)}换一道</button>` : ""}
        <button class="tutorial" data-open="${id}">做法 ${ico("right",16)}</button>`}
      </div>
    </div></article>`;
}

function normalizeSearch(s) {
  return s.normalize("NFKC").toLowerCase()
    .replace(/西红柿/g, "番茄").replace(/马铃薯|洋芋/g, "土豆")
    .replace(/卷心菜|圆白菜|洋白菜|高丽菜|包心菜/g, "包菜")
    .replace(/西蓝花/g, "西兰花").replace(/青瓜/g, "黄瓜")
    .replace(/花椰菜|菜花/g, "花菜").replace(/空心菜/g, "蕹菜")
    .replace(/大虾仁/g, "虾仁").replace(/肉沫/g, "肉末");
}
function parse(s) {
  return s.trim().split(/\s+/).filter(Boolean).map(v => {
    const [, name, n, unit] = v.match(/^(\D+)(\d+)(.+)$/);
    return { name, n: Number(n), unit };
  });
}
function quantity(x) {
  if (x.measure !== undefined) return x.measure || "按需";
  const n = x.n * guests / 2;
  return (["个", "朵", "瓣", "条", "张"].includes(x.unit) && n % 1
    ? "约" + Math.ceil(n) : n) + x.unit;
}
// Keep a single measure as printed. Sum fractions and ranges only for identical units.
function combinedAmount(parts) {
  if(parts.length===1)return parts[0];
  const totals=new Map(), rest=[];
  function number(s){
    if(!s.includes("/"))return Number(s);
    const [a,b]=s.split("/");
    return Number(a)/Number(b);
  }
  function format(n){
    const whole=Math.floor(n),fraction=n-whole;
    if(fraction<1e-7 || 1-fraction<1e-7)return String(Math.round(n));
    for(const den of [2,3,4,6,8,12,16,24]){
      const num=Math.round(fraction*den);
      if(Math.abs(fraction-num/den)<1e-7)return (whole?whole+"又":"")+num+"/"+den;
    }
    return String(+n.toFixed(2));
  }
  for(const part of parts){
    const m=part.match(/^(\d+(?:\.\d+|\/\d+)?)(?:[-至](\d+(?:\.\d+|\/\d+)?))?(克|公斤|毫升|个|支|片|条|朵|根|瓣|张|颗|块|大匙|茶匙|小匙|汤匙|杯|只|棵|把|盒|包|粒|碗|罐|斤|枚)$/);
    if(!m){if(part!=="按需"||!rest.includes(part))rest.push(part);continue;}
    const [,lo,hi=lo,unit]=m;
    const [a,b]=totals.get(unit)||[0,0];
    totals.set(unit,[a+number(lo), b+number(hi)]);
  }
  const measures=[...totals].map(([u,[a,b]])=>format(a)+(a===b?"":"-"+format(b))+u);
  return [...measures,...rest].join(" + ");
}

function groceryList(ids) {
  const map = new Map();
  for (const id of ids) {
    for (const x of foods[id]) {
      if (isWater(x.name)) continue;
      const row = map.get(x.name) || { name:x.name, parts:[], seasoning:true, reference:false };
      row.parts.push(quantity(x));
      row.seasoning &&= x.seasoning;
      row.reference ||= !!x.measure;
      map.set(x.name, row);
    }
  }
  const groups = [[], []];
  for (const row of map.values()) {
    row.amount = combinedAmount(row.parts);
    row.key = row.name + row.amount;
    groups[Number(row.seasoning)].push(row);
  }
  return groups;
}
function listItems(rows) {
  return rows.map(x => `<label class="item">
      <input type="checkbox" data-check="${x.key}" ${checked.includes(x.key) ? "checked" : ""}>
      <span class="foodName">${x.name}</span>
      <span class="amount">${x.amount}${x.reference ? "<sup>*</sup>" : ""}</span>
    </label>`).join("");
}
const measureNote = "* 含原菜谱参考量，未完全按人数换算。未标用量的食材按需准备。";
function shopping() {
  const [a,b] = groceryList(shopIds()), all = a.concat(b);
  // Earlier versions saved some grocery checks by name before measures were available.
  const prepared = new Set(checked.map(key => key.replace("约 ", "约")));
  checked = all.filter(x => prepared.has(x.key) || prepared.has(x.name + "看做法")).map(x => x.key);
  const open = $("shopping").querySelector("details")?.open;
  $("shopping").innerHTML = `
    <div class="row"><h2>${ico("basket", 24)}${tab===3?"一周采购":"买菜清单"}</h2>
      <button data-action="copy">${ico("copy", 16)}复制清单</button>
    </div>
    <div class="shopState">
      <small id="progress" role="status"></small>
      <progress id="prepared" aria-label="备菜进度" max="${all.length}"></progress>
      <button data-action="pending">只看未勾选</button>
    </div>
    <div class="items">${listItems(a)}</div>
    ${b.length ? `<details ${open ? "open" : ""}>
      <summary>调料备忘（${b.length}）</summary><div class="items">${listItems(b)}</div>
    </details>` : ""}
    <p id="ready" hidden>都备齐了，可以开火啦！</p>
    ${all.some(x => x.reference) ? `<small class="measureNote">${measureNote}</small>` : ""}
    <button data-action="meal" class="primary" id="cookAfterShopping" data-today-only></button>`;
  updateShopping();
}
function updateShopping() {
  const left = $("prepared").max - checked.length;
  $("progress").textContent = "已备 " + checked.length + "/" + $("prepared").max;
  $("prepared").value = checked.length;
  $("shopping").classList.toggle("pending", pendingOnly);
  $("shopping").querySelector("[data-action=pending]").setAttribute("aria-pressed", pendingOnly);
  $("ready").hidden = !!left;
  const spices = $("shopping").querySelector("details");
  if (spices) {
    const remaining = spices.querySelectorAll("input:not(:checked)").length;
    spices.hidden = pendingOnly && !remaining;
    if (pendingOnly && remaining) spices.open = true;
    spices.querySelector("summary").textContent = pendingOnly
      ? "还缺的调料（" + remaining + "）" : "调料备忘（" + spices.querySelectorAll("input").length + "）";
  }
}
function alignWeek(){
  let changed=false;
  for(const d of Object.keys(week)){
    if(+d<=today || +d>today+6){
      delete week[d];
      changed=true;
    }
  }
  const dates=Object.keys(week);
  if(dates.some(d=>week[d].filter(id=>category(id)!==3).length!==guests+1)){
    const savedStaple=withStaple;
    for(const id of shopIdsForWeek())planningUsed.add(id);
    for(const date of dates){
      withStaple=week[date].some(id=>category(id)===3);
      week[date]=menuFor(+date,week[date]);
      for(const id of week[date])planningUsed.add(id);
    }
    planningUsed.clear();
    withStaple=savedStaple;
    lastWeek=null;
    changed=true;
  }
  if(changed)write("planned",week);
}
const weekDays=()=>Array.from({length:7},(_,i)=>today+i);
function planFor(d){return d===today?menu:week[d]||[]}
function shopIdsForWeek(){return weekDays().flatMap(planFor)}
function shopIds(){return tab===3?shopIdsForWeek():menu}
function plannedIndex(ids,id){
  return ids.findIndex(n=>category(n)===category(id)||(guests===1&&[1,2].includes(category(n))&&[1,2].includes(category(id))));
}
function futurePicker(id){
  return `<details class="future"><summary>${ico("calendar",17)}安排到其他日期 ${ico('down',15)}</summary>
    <div><select aria-label="安排日期" id="futureDay">${weekDays().slice(1).map(d=>{
      const ids=planFor(d),pos=plannedIndex(ids,id);
      const note=!ids.length?"自动配齐一桌":ids.includes(id)?"已安排":pos===-1?"加主食":"替换"+recipes[ids[pos]][0];
      return `<option value="${d}">${dayText(d)} · ${note}</option>`;
    }).join("")}</select><button class="primary" data-future="${id}">安排</button></div></details>`;
}
function assignDish(id,date){
  lastWeek=JSON.stringify({week,checked:tab===3?checked:weekChecks});
  if(!week[date]?.length){
    for(const n of shopIdsForWeek())planningUsed.add(n);
    week[date]=menuFor(date);
    planningUsed.clear();
  }
  const ids=week[date],pos=plannedIndex(ids,id);
  if(!ids.includes(id)){
    if(pos===-1)ids.push(id);
    else ids[pos]=id;
  }
  write("planned",week);
  dialog.close();
  go(3);
  document.querySelector('[data-date="'+date+'"]').scrollIntoView({block:'center'});
  message("已安排到 "+dayText(date));
}
function changePlannedDish(date,index){
  const ids=week[date];
  if(!ids)return;
  lastWeek=JSON.stringify({week,checked});
  for(const id of shopIdsForWeek()) planningUsed.add(id);
  const choices=candidates(category(ids[index]),ids);
  planningUsed.clear();
  ids[index]=choices[Math.floor(Math.random()*choices.length)];
  write("planned",week);
  render();
}
function planAhead(d,all=false){
  lastWeek=JSON.stringify({week,checked});
  const days=weekDays().slice(1);
  const toFill=all?days.filter(date=>!week[date]?.length):[d];
  planningUsed.clear();
  for(const date of weekDays()) for(const id of planFor(date))planningUsed.add(id);
  const oldPins=pins;
  pins=[];
  for(const date of toFill){
    week[date]=menuFor(date,planFor(date),true);
    for(const id of week[date])planningUsed.add(id);
  }
  pins=oldPins;
  planningUsed.clear();
  write("planned",week);
  render();
}
function undoPlan(){
  const before=JSON.parse(lastWeek);
  Object.keys(week).forEach(k=>delete week[k]);
  Object.assign(week,before.week);
  checked=before.checked;
  lastWeek=null;
  write("planned",week);
  render();
}
function planner(){
  const days=weekDays();
  const count=days.filter(d=>planFor(d).length).length;
  $("planner").innerHTML=`<div class="planHeader">
     <p>${dayText(today)} 至 ${dayText(today+6)}　·　已安排 ${count} 天</p>
     <div>${lastWeek?'<button class="plain" data-action="undoPlan">撤销</button>':""}
      <button class="primary" data-action="fillWeek">${ico(count===7?'basket':'spark')}${count===7?'一周采购':'排满一周'}</button></div>
    </div>
    <div class="week">${days.map((d,i)=>{
      const ids=planFor(d);
      const label=i===0?'今天':i===1?'明天':'周'+"日一二三四五六"[new Date(d*86400000).getUTCDay()];
      return `<article data-date="${d}"><div class="weekday">
        <b>${label}</b><small>${dayText(d)}</small>
        <div>${!i?'<button data-tab="0">调整今天</button>': ids.length?
         `<button data-plan="${d}">${ico("change",16)}换一桌</button><button class="dropDay" aria-label="清空${dayText(d)}" data-clear="${d}">${ico('close',16)}</button>`:
         `<button data-plan="${d}">${ico("plus",16)}安排菜单</button>`}</div>
        </div>${ids.length?`<div class="weekFoods">${ids.map((id,j)=>`<div class="assigned"><button data-open="${id}"><span class="cover">${photo(id,true)}</span><span>${recipes[id][0]}</span></button>
         ${i?`<button data-replace="${d}" data-index="${j}" aria-label="更换${recipes[id][0]}">${ico("change",15)}</button>`:""}</div>`).join("")}</div>`:""}</article>`;
    }).join("")}</div>
    <p class="planNote">提前安排的菜单会在当天自动启用。下方汇总已安排的 ${count} 天用料，基础份量按当前 ${guests} 人计算。</p>`;
}
function setTab(next){
  if(tab===3 && next!==3){ weekChecks=checked; checked=todayChecks; }
  if(tab!==3 && next===3){ todayChecks=checked; checked=weekChecks; }
  tab=next;
}

const searchIndex=recipes.map((r,i)=>normalizeSearch([r[0],originals[i],r[8],r[9],r[12],...foods[i].map(x=>x.name)].join(" ")));
const subjects=[
  ["全部灵感",()=>true],
  ["下班快手",i=>recipes[i][1]<=20],
  ["博主灵感",i=>[38,86,117,460,520,2,1,0,46,60,6,36].includes(i)],
  ["江南家常",i=>/江苏|上海|江浙|本帮|葱油|酒酿|腌笃鲜|白斩|油爆|油焖笋|糖醋|雪菜|清炒虾仁|桂花|草头|茭白|四喜|红烧肉/.test(searchIndex[i])],
  ["一锅搞定",i=>/焖饭|炊饭|烩饭|焖面|拌饭|汤面|砂锅|煲仔|炖饭|火锅|杂炊|浓汤/.test(searchIndex[i])],
  ["柑橘清香",i=>/柠檬|柚|橙|青柠|金桔|金橘|柑橘/.test(searchIndex[i])],
  ["风味小馆",i=>/照烧|咖喱|意式|日式|泰式|韩式|味噌|迷迭香|罗勒|芝士|奶酪|橄榄油|黄油/.test(searchIndex[i])]
];
function chips(){
  $("collections").innerHTML=subjects.map(([title],n)=>`<button data-collection="${n}" aria-pressed="${collection===n}">${title}</button>`).join("");
  $("types").innerHTML=["全部",...categories].map((title,n)=>`<button data-cat="${n}" aria-pressed="${filter===n}">${title}</button>`).join("");
  const terms=searchTerms();
  $("pantry").innerHTML=`<b>冰箱里有什么？</b><small>多选时，优先找同时用到这些食材的菜。</small><div>${$ingredientChoices.map(t=>`<button data-ingredient="${t}" aria-pressed="${terms.includes(normalizeSearch(t))}">${t}</button>`).join("")}</div>`;
}
const $ingredientChoices="鸡蛋 番茄 鸡腿 鸡胸肉 五花肉 猪肉 牛肉 虾仁 排骨 鱼 豆腐 土豆 黄瓜 包菜 白菜 茄子 菠菜 香菇 玉米 西兰花 南瓜 胡萝卜 洋葱 米饭".split(" ");
function searchTerms(){return normalizeSearch($("search").value.trim()).split(/[\s,、+;]+/).filter(Boolean)}
function renderCards(reset=false){
  if(reset===true)visibleLimit=24;
  if(!tab){
    $("cards").className="menuGrid count"+menu.length;
    $("cards").innerHTML=menu.map(card).join("");
    $("loadMore").hidden=true;
    return;
  }
  if(tab===3)return;
  chips();
  const terms=searchTerms(),sort=$("sort").value,fl=$("flavor").value,dur=+$("duration").value;
  let ids=(tab===2?[...fav]:recipes.map((_,i)=>i)).filter(i=>
    (!filter||category(i)===filter-1)&&(!fl||recipes[i][9]===fl)&&(!dur||recipes[i][1]<=dur)&&subjects[collection][1](i));
  const candidates=ids;
  ids=ids.filter(i=>terms.every(t=>searchIndex[i].includes(t)));
  const full=ids.length;
  if(!full&&terms.length>1){
    const hits=i=>terms.filter(t=>searchIndex[i].includes(t)).length;
    ids=candidates.filter(hits).sort((a,b)=>hits(b)-hits(a));
  }
  if(sort==="fast")ids.sort((a,b)=>recipes[a][1]-recipes[b][1]);
  else if(sort==="few")ids.sort((a,b)=>foods[a].length-foods[b].length);
  else if(terms.length&&full) {
    const rank=i=>Number(normalizeSearch(originals[i])===terms.join(""))*10+terms.filter(t=>normalizeSearch(recipes[i][0]).includes(t)).length;
    ids.sort((a,b)=>rank(b)-rank(a));
  }
  $("matches").textContent=(full||!ids.length?"共 ":"没找到完全匹配的菜，部分匹配 ")+ids.length+" 道";
  $("reset").hidden=!(terms.length||filter||collection||sort||fl||dur);
  $("cards").className="catalog";
  $("cards").innerHTML=ids.slice(0,visibleLimit).map(card).join("")||
    `<div class="empty">${ico(tab===2?"heart":"search",36)}<h2>${tab===2&&!fav.length?"还没有收藏":"试试少选一项食材"}</h2><p>${tab===2&&!fav.length?"点菜品右上角的爱心，下次就能直接找到。":"换个关键词，或者清空筛选看看。"}</p><button class="primary" data-tab="${tab===2&&fav.length?2:1}">${tab===2&&fav.length?"全部收藏":"浏览全部菜谱"}</button></div>`;
  $("loadMore").hidden=ids.length<=visibleLimit;
}
function render(){
  alignWeek();
  const home=!tab,library=tab===1||tab===2;
  document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-current",+b.dataset.tab===tab?"page":"false"));
  document.querySelector("h1").textContent=["今日菜单","发现菜谱","我的收藏","一周计划"][tab];
  $("date").textContent=home?dayText(today,true):library?(tab===1?recipes.length:fav.length)+" 道":"";
  $("feature").hidden=!home;
  if(home)feature();
  document.querySelector(".people").innerHTML=members();
  $("taste").value=taste;
  for(const el of [$("shuffle"),$("meal"),$("menuBar"),$("cookBar"),document.querySelector(".tasteSelect")])el.hidden=!home;
  $("undo").hidden=!previous;
  $("planner").hidden=tab!==3;
  $("cards").hidden=tab===3;
  $("filters").hidden=!library;
  $("loadMore").hidden=true;
  $("shopping").hidden=library;
  $("quick").disabled=$("shuffle").disabled=menu.every(i=>pins.includes(i));
  $("shuffle").innerHTML=ico("shuffle",18)+(pins.length?"换其他菜":"换一桌");
  $("menuCount").textContent=categories.map((name,k)=>{
    const count=menu.filter(i=>category(i)===k).length;
    return count?count+" "+["荤","素","汤","主食"][k]:"";
  }).filter(Boolean).join(" · ");
  $("menuCount").setAttribute("aria-label",guests+" 人 "+(menu.length-Number(withStaple))+" 道菜");
  $("staple").setAttribute("aria-pressed",withStaple);
  $("staple").innerHTML=ico(withStaple?"minus":"plus",15)+(withStaple?"去掉主食":"加主食");
  if(tab===3)planner();
  renderCards();
  if(!library)shopping();
  reflectMeal();
  persist();
}
function go(next){
  clearTimeout(toast);
  $("toast").textContent="";
  setTab(next);
  filter=collection=0;
  visibleLimit=24;
  $("pantry").hidden=true;
  $("fridge").setAttribute("aria-expanded","false");
  for(const id of ["flavor","search","duration","sort"])$(id).value="";
  render();
  window.scrollTo(0,0);
}

function ingredientTable(id) {
  if (foods[id].every(x => x.measure === "" && !x.group)) {
    return '<div class="ingredients unmeasured">' + foods[id].map(x =>
      '<span>' + x.name + '</span>').join("") + '</div>';
  }
  return '<div class="ingredients">' + foods[id].map(x =>
    (x.group ? '<strong class="foodGroup">' + x.group + '</strong>' : '') +
    '<div class="row' + (x.name.length + quantity(x).length > 8 ? ' long' : '') +
    '"><span>' + x.name + '</span><span>' + quantity(x) + '</span></div>'
  ).join("") + '</div>';
}
// Timer parsing
function durationChoices(text) {
  // Preserve the order of actions. Use the first end of a range for a check-in.
  const unit = {小时:3600, 分钟:60, 秒:1, 秒钟:1};
  const time = /(\d+(?:\.\d+|\/\d+)?|半)(?:\s*(?:至|到|[-–—~～])\s*\d+(?:\.\d+)?)?\s*个?\s*(小时|分钟|秒钟?)/g;
  const found = [];
  let prevEnd = -1, prevScale = 0;
  text = text.normalize("NFKC");
  for (const match of text.matchAll(time)) {
    const [phrase, raw, kind] = match;
    const [n,d = 1] = raw.split("/");
    const scale = unit[kind], value = raw === "半" ? 0.5 : Number(n)/Number(d);
    const seconds = Math.round(value * scale);
    if (!Number.isSafeInteger(seconds) || seconds < 1 || seconds > 48*3600) continue;
    const label = phrase.replace(/\s+/g, "");
    if (prevEnd !== -1 && prevScale > scale && !text.slice(prevEnd, match.index).trim()) {
      const last = found[found.length-1];
      last.seconds += seconds;
      last.label += label;
    } else {
      found.push({seconds, label});
    }
    prevEnd = match.index + phrase.length;
    prevScale = scale;
  }
  return found;
}
// End timer parsing
const kitchen = read("kitchen", {});
const stepsFor = id => recipes[id][6].split("|");
const progressByDish = new Map(kitchen.day === today && Array.isArray(kitchen.steps)
  ? kitchen.steps.filter(([id,i]) => recipes[id] && Number.isInteger(i) && i >= 0 && i < stepsFor(id).length)
  : []);
const finished = new Set(kitchen.day === today && Array.isArray(kitchen.done) ? kitchen.done : []);
let lastDish = kitchen.day === today ? kitchen.last : null;
function reflectMeal() {
  $("cookStatus").innerHTML=ico("chef",24)+"<div><b>整桌跟做</b><small>按耗时安排顺序，可同时计时</small></div>";
  const done = menu.filter(id => finished.has(id)).length;
  const begun = done || menu.some(id => progressByDish.has(id));
  const label = done === menu.length ? "全桌完成" : begun ? "继续做饭" : "开始做饭";
  $("meal").innerHTML = ico(done === menu.length ? "check" : "chef",19) + label;
  if ($("cookAfterShopping")) {
    $("cookAfterShopping").innerHTML = ico("chef",20) + label + " · " +
      (begun ? "已完成 " + done + "/" + menu.length : "共 " + menu.length + " 道");
  }
}
function saveKitchen() {
  write("kitchen", {day:today, steps:[...progressByDish], done:[...finished], last:lastDish});
  reflectMeal();
}
// Rank by the longest explicit wait, without pretending it's the total cooking time.
function mealOrder() {
  function duration(id) {
    const longest = Math.max(0, ...durationChoices(recipes[id][6]).map(t => t.seconds));
    return longest || (recipes[id][1] || 0) * 60;
  }
  const scores = new Map(menu.map(id => [id, duration(id)]));
  return [...menu].sort((a,b) => scores.get(b) - scores.get(a) || Number(category(b) === 2) - Number(category(a) === 2));
}
function replacementSlot(id) {
  return menu.reduce((last, i, index) => {
    const same = category(i) === category(id) ||
      (guests === 1 && [1,2].includes(category(i)) && [1,2].includes(category(id)));
    return same && !pins.includes(i) ? index : last;
  }, -1);
}
// One independent timer per dish. Store deadlines, not ticking counters.
const timerDock = $("timers");
const savedTimers = read("timers", []);
const timers = new Map();
if (Array.isArray(savedTimers)) {
  for (const t of savedTimers) {
    if (t && Number.isInteger(t.id) && recipes[t.id] && Number.isInteger(t.step) &&
        t.step >= 0 && t.step < stepsFor(t.id).length && Number.isFinite(t.until) &&
        Number.isFinite(t.left) && t.updated > Date.now() - 3*86400000) timers.set(t.id, t);
  }
}
let expanded = false, timerLoop, sound;
function prepareSound() {
  try {
    sound ||= new (window.AudioContext || window.webkitAudioContext)();
    if (sound.state === "suspended") sound.resume().catch(() => {});
  } catch {} // A visual reminder still works on devices that do not allow audio.
}
function chime() {
  if (sound?.state !== "running") return;
  for (const [i, hz] of [659, 880, 988].entries()) {
    const wave = sound.createOscillator(), gain = sound.createGain();
    const start = sound.currentTime + i * 0.22;
    wave.frequency.value = hz;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
    wave.connect(gain).connect(sound.destination);
    wave.start(start);
    wave.stop(start + 0.5);
  }
}
function clockText(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600);
  const parts = [Math.floor(s / 60) % 60, s % 60];
  if (h) parts.unshift(h);
  return parts.map(x => String(x).padStart(2, "0")).join(":");
}
function timeLabel(seconds) {
  const hrs = Math.floor(seconds / 3600), mins = Math.floor(seconds / 60) % 60;
  return (hrs ? hrs + "小时" : "") + (mins ? mins + "分钟" : "") +
    (seconds % 60 ? seconds % 60 + "秒" : "");
}
function timerChoices(id, step) {
  if (timers.has(id)) return "";
  const options = durationChoices(stepsFor(id)[step]);
  const times = [...new Set(options.map(t => t.seconds))];
  const range = options.some(t => /[至到–—~～-]/.test(t.label));
  return `<div class="timerChoices">
    ${times.map(s => `<button data-seconds="${s}" aria-label="计时${timeLabel(s)}">
      ${ico("timer",17)}${timeLabel(s)}</button>`).join("")}
    <button data-action="custom" aria-expanded="false" aria-controls="manualTimer">
      ${ico(times.length ? "plus" : "timer",17)}${times.length ? "自定义" : "设置计时"}</button>
    </div>
    ${range ? "<small class='rangeNote'>时间有范围时，按较短时间提醒。</small>" : ""}
    <form id="manualTimer" hidden>
      <label><input type="number" inputmode="numeric" min="0" max="2880" value="5" name="minutes" aria-label="分钟">分</label>
      <label><input type="number" inputmode="numeric" min="0" max="59" value="0" name="seconds" aria-label="秒">秒</label>
      <button class="primary" type="submit">开始</button>
      <small role="alert"></small>
    </form>`;
}
function changeTimer(id, action, seconds) {
  const t = timers.get(id), now = Date.now();
  if (action === "start") {
    if (t || seconds < 1 || seconds > 48*3600 || !Number.isInteger(seconds)) return;
    prepareSound();
    timers.set(id, {id, step:progressByDish.get(id), until:now + seconds*1000, left:0, updated:now});
  } else if (action === "stop") {
    timers.delete(id);
  } else if (t && !t.due) {
    t.updated = now;
    if (t.left) {
      prepareSound();
      t.until = now + t.left;
      t.left = 0;
    } else {
      t.left = Math.max(0, t.until - now);
    }
  }
  write("timers", [...timers.values()]);
  if (timers.size < 2) expanded = false;
  drawTimers();
  if (current === id && $("timerChoices") && progressByDish.has(id)) {
    $("timerChoices").innerHTML = timerChoices(id, progressByDish.get(id));
  }
}
function drawTimers() {
  if (dialog.open && $("dishTabs")) drawTabs();
  timerDock.hidden = !timers.size;
  clearInterval(timerLoop);
  timerDock.replaceChildren();
  if (!timers.size) return;
  const inOrder = [...timers.values()].sort((a,b) =>
    Number(!!a.left) - Number(!!b.left) || a.until - b.until);
  const first = inOrder[0];
  timerDock.innerHTML = `<div class="timerRows">${inOrder.map((t, n) => {
    const name = recipes[t.id][0];
    return `<div class="countdown${t.due ? " ringing" : ""}" ${n && !expanded ? "hidden" : ""}>
      <div class="timerDish"><b>${name}</b><small>第 ${t.step + 1} 步${t.left ? " · 已暂停" : ""}</small></div>
      ${t.due ? '<strong role="alert">时间到</strong>' :
        `<strong role="timer" data-time="${t.id}"></strong>
         <button data-pause="${t.id}" aria-label="${t.left ? "继续" : "暂停"}${name}计时">${ico(t.left ? "play" : "pause",19)}</button>`}
      <button data-stop="${t.id}" aria-label="${t.due ? "确认" : "取消"}${name}计时">${t.due ? "知道了" : ico("close",18)}</button>
    </div>`;
  }).join("")}</div>
    <div class="timerFoot"><small>${first.due ? "请检查这一步的进度" : "请保持网页打开，后台提醒可能延迟"}</small>
    ${timers.size > 1 ? `<button data-action="timers" aria-expanded="${expanded}">${expanded ? "收起" : "全部 " + timers.size + " 个"} ${ico("next",14)}</button>` : ""}
    </div>`;
  if (inOrder.some(t => !t.due && !t.left)) timerLoop = setInterval(tick, 500);
  tick();
}
function tick() {
  const now = Date.now();
  let alarm = false;
  for (const t of timers.values()) {
    if (t.due) continue;
    const ms = t.left || t.until - now;
    if (ms <= 0) {
      t.due = alarm = true;
      continue;
    }
    const display = timerDock.querySelector(`[data-time="${t.id}"]`);
    const text = clockText(ms);
    if (display && display.textContent !== text) display.textContent = text;
  }
  if (alarm) {
    if (timers.size > 1) expanded = true;
    write("timers", [...timers.values()]);
    drawTimers();
    chime();
  }
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) tick();
});
document.addEventListener("submit", e => {
  if (e.target.id !== "manualTimer") return;
  e.preventDefault();
  const form = e.target;
  const seconds = Number(form.elements.minutes.value) * 60 + Number(form.elements.seconds.value);
  if (seconds < 1 || seconds > 48*3600) {
    form.querySelector("small").textContent = "可设置 1 秒到 48 小时";
    return;
  }
  changeTimer(current, "start", seconds);
});
function show(id) {
  current = id;
  let [name, time, , desc, , , steps, tip] = recipes[id],
    liked = fav.includes(id),
    scroll = dialog.open ? document.getElementById("detail").scrollTop : 0;
  const oneSide = guests === 1 && [1,2].includes(category(id));
  const action = menu.includes(id) ? "已在今日菜单 · 返回"
    : category(id) === 3 && !withStaple ? "加入今日菜单，添加主食"
    : replacementSlot(id) < 0 ? "同类菜已保留 · 返回菜单调整"
    : "加入今日菜单，替换一道" + categories[oneSide ? category(menu[1]) : category(id)];

  const detailed = id < firstNew;
  const credit = detailed
    ? (photoAsset(id) ? "参考与图片 · HowToCook" : "")
    : dishPhotos[originals[id]][1].replace("图片与做法", "参考与图片").replace("同名菜实拍", "参考与图片");
  const portions = detailed ? '<div class="people">' + members() + '</div>' : '';
  const position = progressByDish.get(id) || 0;
  const lines = steps.split("|");
  const method = lines.map((s, i) =>
    '<li class="step"><b aria-hidden="true">' + (i + 1) + '</b><div>' + s + '</div></li>'
  ).join("");
  const note = detailed ? "下方用量已按人数调整" :
    (foods[id].some(x => x.measure) ? "用量为原菜谱参考值，可按人数调整" : "");
  $("detail").innerHTML = `<div class="cover">${photo(id)}
      <button class="detailHeart ${liked ? "liked" : ""}" data-fav="${id}" aria-pressed="${liked}">
        ${ico("heart", 20, liked)}${liked ? "已收藏" : "收藏"}
      </button>
    </div>
    <div class="inside">
      <h2 id="dishName">${name}</h2><div class="meta">${metadata(id)}</div><div class="hint">${ico("spark",17)}<span>${editions[id].tip}</span></div>
      <button class="cookStart" data-action="cook">${ico("chef",21)}
        ${position ? "继续第 " + (position+1) + " 步" : "分步跟做"}
        <span>大字模式 · 共 ${lines.length} 步</span>${ico("next",17)}
      </button>
      <div class="row"><h3>食材与调料</h3>${portions}</div>
      ${note ? "<p class='portionNote'>" + note + "</p>" : ""}
      ${ingredientTable(id)}
      <h3>烹饪步骤</h3>
      <ol class="method">${method}</ol>
      ${detailed && tip && !editions[id].steps ? '<div class="tip"><b>灶头小窍门</b>'+tip+'</div>' : ""}
      ${!detailed && tip && !editions[id].steps ? '<small class="credit">'+tip+'</small>' : ""}
      ${credit ? '<small class="credit">'+credit+'</small>' : ""}
      <button class="primary" data-add="${id}">${action}</button>
      ${futurePicker(id)}
    </div>`;
  dialog.append(timerDock);
  if (!dialog.open) dialog.showModal();
  document.getElementById("detail").scrollTop = scroll;
}
// Keep the step for each dish until the menu resets for the next day.
let readingPosition = 0;
let screenLock;
function releaseScreen() {
  if (screenLock) screenLock.release().catch(() => {});
  screenLock = null;
}
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  document.body.append(timerDock);
  queue = [];
  releaseScreen();
  syncDate();
});
async function keepAwake(button) {
  if (screenLock) return releaseScreen();
  button.disabled = true;
  try {
    const lock = await navigator.wakeLock.request("screen");
    if (!button.isConnected || !dialog.open) return await lock.release();
    screenLock = lock;
    button.setAttribute("aria-pressed", "true");
    button.textContent = "屏幕常亮中 · 点击关闭";
    lock.addEventListener("release", () => {
      if (screenLock === lock) screenLock = null;
      button.setAttribute("aria-pressed", "false");
      button.textContent = "保持屏幕常亮";
    });
  } catch {
    button.textContent = "暂时无法常亮，点此重试";
  } finally {
    button.disabled = false;
  }
}
let queue = [];
function openMeal() {
  queue = mealOrder();
  const pending = queue.filter(id => !finished.has(id));
  const resume = pending.includes(lastDish) ? lastDish :
    pending.find(id => progressByDish.has(id)) ?? pending[0];
  if (resume === undefined) return mealComplete();
  cook(resume, true);
}
function cook(id, together) {
  if (!together) queue = [];
  readingPosition = together ? 0 : $("detail").scrollTop;
  $("detail").innerHTML = `<section class="cooking${together ? " together" : ""}">
    <div class="cookHeader">
      ${together ? `<span class="tableIcon">${ico("chef",21)}</span><h2>整桌跟做</h2><small id="doneCount"></small>` :
      `<button data-action="overview">${ico("back")}菜谱</button><h2 id="dishName">${recipes[id][0]}</h2>`}
    </div>
    ${together ? '<div id="dishTabs" role="group" aria-label="切换菜品"></div>' : ""}
    <div class="cookBody">
      <div id="cookContent"></div>
      ${navigator.wakeLock ? '<button class="awake" data-action="awake" aria-pressed="false">保持屏幕常亮</button>' : ""}
    </div>
    <div class="cookControls">
      <button class="ghost" data-action="prev">${ico("back")}上一步</button>
      <button class="primary" data-action="next"></button>
    </div>
  </section>`;
  dialog.querySelector(".cookControls").before(timerDock);
  if (!dialog.open) dialog.showModal();
  switchDish(id);
  dialog.querySelector("[data-action=next]").focus({preventScroll:true});
}
function drawTabs() {
  const tabs = $("dishTabs");
  if (!tabs) return;
  const completed = queue.filter(id => finished.has(id)).length;
  $("doneCount").textContent = `已完成 ${completed} / ${queue.length}`;
  tabs.innerHTML = queue.map(id => {
    const pos = progressByDish.get(id), done = finished.has(id);
    const t = timers.get(id);
    const status = t ? ico("timer",14) + (t.due ? "时间到" : t.left ? "已暂停" : "计时中") :
      done ? "✓ 已完成" : pos === undefined ? "待做" : `第 ${pos + 1}/${stepsFor(id).length} 步`;
    return `<button data-dish="${id}" aria-pressed="${current === id}" class="${done ? "done" : ""}">
      <span>${recipes[id][0]}</span><small>${status}</small></button>`;
  }).join("");
  const button = tabs.querySelector('[aria-pressed="true"]');
  tabs.scrollLeft = button.offsetLeft + (button.offsetWidth - tabs.clientWidth) / 2;
}
function switchDish(id) {
  current = id;
  if (menu.includes(id)) lastDish = id;
  const name = recipes[id][0];
  $("cookContent").innerHTML = `
    <div class="cover">${photo(id)}
      ${queue.length ? `<h2 id="dishName">${name}</h2>` : ""}
    </div>
    <div id="instruction" aria-live="polite" aria-atomic="true"></div>
    <div id="timerChoices"></div>
    <div id="cookTip" class="hint">${ico("spark",17)}<span>${editions[id].tip}</span></div>
    <details><summary>查看食材与调料 · ${id < firstNew ? guests + " 人份" : "原菜谱用量"}</summary>
      ${ingredientTable(id)}</details>`;
  if (queue.length && finished.has(id)) {
    drawTabs();
    $("instruction").innerHTML = '<p class="doneNote">这道菜已做好</p>';
    dialog.querySelector("[data-action=prev]").disabled = false;
    dialog.querySelector("[data-action=prev]").textContent = "重做这道";
    dialog.querySelector("[data-action=next]").textContent = "继续做饭";
    dialog.querySelector(".cookBody").scrollTop = 0;
    return;
  }
  dialog.querySelector("[data-action=prev]").innerHTML = ico("back") + "上一步";
  updateStep(progressByDish.get(id) || 0);
}
function updateStep(i) {
  const id = current, steps = stepsFor(id);
  if (i < 0 || i >= steps.length) return;
  progressByDish.set(id, i);
  if (!queue.length && i > 0) finished.delete(id);
  saveKitchen();
  drawTabs();
  const last = i === steps.length - 1;
  $("instruction").innerHTML = `<div class="stepNumber">第 ${i+1} 步
    <div class="segments" aria-hidden="true">${steps.map((_,n) => `<i class="${n <= i ? "filled" : ""}"></i>`).join("")}</div>
    <small>共 ${steps.length} 步</small></div>
    <p>${steps[i]}</p>`;
  $("timerChoices").innerHTML = timerChoices(id, i);
  dialog.querySelector("[data-action=prev]").disabled = i === 0;
  dialog.querySelector("[data-action=next]").innerHTML = last
    ? ico("check",22) + (queue.length ? "做好这道" : "完成") : "下一步" + ico("next");
  dialog.querySelector(".cookBody").scrollTop = 0;
}
function changeStep(forward) {
  const id = current, i = progressByDish.get(id);
  if (queue.length && finished.has(id)) {
    if (!forward) {
      finished.delete(id);
      return switchDish(id);
    }
  } else {
    if (!forward || i + 1 < stepsFor(id).length) return updateStep(i + (forward ? 1 : -1));
    progressByDish.delete(id);
    finished.add(id);
    saveKitchen();
    if (!queue.length) return overview();
  }
  const next = queue.find(n => !finished.has(n) && !timers.has(n)) ?? queue.find(n => !finished.has(n));
  if (next === undefined) return mealComplete();
  switchDish(next);
}
function mealComplete() {
  releaseScreen();
  $("detail").innerHTML = `<section class="mealDone">
    <span class="tada">${ico("check",30)}</span>
    <h2 id="dishName">开饭啦！</h2>
    <p>今天的 ${queue.length} 道菜都做好了</p>
    <div class="doneList">${queue.map(id => `<div><div class="cover">${photo(id)}</div>
      <span>${recipes[id][0]}</span>
      <button data-redo="${id}">重做</button></div>`).join("")}</div>
    <button class="primary" data-action="close">返回今日菜单</button>
  </section>`;
  dialog.append(timerDock);
  if (!dialog.open) dialog.showModal();
  $("detail").scrollTop = 0;
}
function overview() {
  releaseScreen();
  show(current);
  $("detail").scrollTop = readingPosition;
  dialog.querySelector(".cookStart").focus({preventScroll:true});
}
dialog.addEventListener("cancel", e => {
  if (dialog.querySelector(".cooking") && !queue.length) {
    e.preventDefault();
    overview();
  }
});
$("taste").innerHTML=["不限",...flavors].map(t=>`<option value="${t}">${t==="不限"?"全部口味":t}</option>`).join("");
$("flavor").innerHTML=options("全部口味",flavors);
$("tasteIcon").innerHTML=ico("adjust",17);
$("taste").onchange=e=>{
  rememberMenu();
  taste=e.target.value;
  menu=menuFor(today,menu,true);
  render();
  if(pins.length)message("已保留选中的菜，其他菜优先匹配口味");
};
$("fridge").innerHTML=ico("fridge",18)+"冰箱找菜";
$("searchGo").innerHTML=ico("search",22);
$("searchbox").insertAdjacentHTML("afterbegin",ico("search",20));
$("search").oninput=()=>renderCards(true);
for(const id of ["sort","duration","flavor"])$(id).onchange=()=>renderCards(true);
document.querySelectorAll("nav button").forEach(b=>b.insertAdjacentHTML("afterbegin",ico(["home","book","heart","calendar"][+b.dataset.tab],22)));
$("cards").addEventListener("click",e=>{
  const el=e.target.closest(".catalog .card");
  if(el&&!e.target.closest("button"))show(+el.querySelector("[data-open]").dataset.open);
});
let touchX;
$("feature").addEventListener("touchstart",e=>{touchX=e.touches[0].clientX},{passive:true});
$("feature").addEventListener("touchend",e=>{
  const delta=e.changedTouches[0].clientX-touchX;
  if(Math.abs(delta)>65)changeSlide(delta<0?1:-1);
},{passive:true});
function changeSlide(delta){
  spotlight=(spotlight+delta+stars.length)%stars.length;
  feature();
}
function extraAction(b){
  const d=b.dataset;
  if(d.future!=null)assignDish(+d.future,+$("futureDay").value);
  else if(d.slide)changeSlide(+d.slide);
  else if(d.collection!=null){collection=+d.collection;renderCards(true)}
  else if(d.ingredient){
    const keys=new Set(searchTerms()),key=normalizeSearch(d.ingredient);
    if(keys.has(key))keys.delete(key);else keys.add(key);
    $("search").value=[...keys].join(" ");
    renderCards(true);
  }else if(d.replace)changePlannedDish(+d.replace,+d.index);
  else if(d.plan)planAhead(+d.plan);
  else if(d.clear){
    lastWeek=JSON.stringify({week,checked});
    delete week[d.clear];
    write("planned",week);
    render();
  }else if(d.action==="fillWeek"){
    if(weekDays().every(d=>planFor(d).length))$("shopping").scrollIntoView({behavior:"smooth"});
    else planAhead(null,true);
  }else if(d.action==="undoPlan")undoPlan();
  else if(d.action==="top")window.scrollTo({top:0,behavior:"smooth"});
  else if(d.action==="fridge"){
    $("pantry").hidden=!$("pantry").hidden;
    b.setAttribute("aria-expanded",!$("pantry").hidden);
  }else if(d.action==="search"){
    if(tab!==1)go(1);
    $("search").focus();
  }else if(d.fav!=null){
    const id=+d.fav;
    fav=fav.includes(id)?fav.filter(v=>v!==id):[id,...fav];
    document.querySelectorAll('.heart[data-fav="'+id+'"]').forEach(btn=>btn.outerHTML=favorite(id));
    if(tab===2)renderCards();
    if(dialog.open)show(id);
    $("date").textContent=tab===2?fav.length+" 道":$("date").textContent;
    write("fav",fav);
  }else return false;
  return true;
}

function swap(index) {
  const choices = candidates(category(menu[index]), menu);
  menu[index] = choices[Math.floor(Math.random() * choices.length)];
}
async function copyList() {
  let lines = [
    (tab === 3 ? "一周采购（每天 " : "今天的菜单（") + guests + " 人份）",
    shopIds().map((i) => recipes[i][0]).join("、"),
  ];
  const groups = groceryList(shopIds());
  groups.forEach((rows,k) => {
    if (!rows.length) return;
    lines.push(k === 0 ? "食材" : "调料",
      ...rows.map(x => (checked.includes(x.key) ? "☑ " : "□ ") +
        x.name + " " + x.amount + (x.reference ? "*" : "")));
  });
  if (groups.flat().some(x => x.reference)) lines.push(measureNote);
  let text = lines.join("\n");
  try {
    await navigator.clipboard.writeText(text);
    message("已复制买菜清单");
  } catch {
    let area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    let ok = document.execCommand("copy");
    if (ok) {
      area.remove();
      message("已复制买菜清单");
    } else {
      area.style.cssText = "width:90%;height:260px;margin:5%";
      area.scrollIntoView();
      message("长按选中文字即可复制");
    }
  }
}
document.addEventListener("click", (e) => {
  let b = e.target.closest("button");
  if (!b || extraAction(b)) return;
  let d = b.dataset;
  if (d.dish != null) return switchDish(+d.dish);
  if (d.redo != null) {
    finished.delete(+d.redo);
    return cook(+d.redo, true);
  }
  if (d.seconds != null) return changeTimer(current, "start", +d.seconds);
  if (d.pause != null) return changeTimer(+d.pause, "pause");
  if (d.stop != null) return changeTimer(+d.stop, "stop");
  if (d.pin != null) {
    const id = +d.pin;
    const keep = !pins.includes(id);
    pins = keep ? [...pins, id] : pins.filter(i => i !== id);
    render();
    message(keep ? "已保留，换一桌时这道菜不变" : "已取消保留");
    return;
  }
  if (d.tab != null) return go(+d.tab);
  if (d.open != null) return show(+d.open);
  if (d.cat != null) {
    filter = +d.cat;
    visibleLimit = 24;
    render();
    return;
  }
  if (d.swap != null) {
    rememberMenu();
    swap(+d.swap);
    render();
    return;
  }
  if (d.add != null) {
    let id = +d.add;
    if (menu.includes(id)) {
      dialog.close();
      return go(0);
    }
    const slot = replacementSlot(id);
    if (slot === -1 && (category(id) !== 3 || withStaple)) {
      dialog.close();
      go(0);
      message("点“已保留”取消后，即可替换同类菜");
      return;
    }
    dialog.close();
    rememberMenu();
    if (slot === -1) {
      withStaple = true;
      menu.push(id);
    } else menu[slot] = id;
    go(0);
    message("已加入今日菜单");
    return;
  }
  switch (d.action) {
    case "meal":
      openMeal();
      break;
    case "prev":
    case "next":
      changeStep(d.action === "next");
      break;
    case "timers":
      expanded = !expanded;
      drawTimers();
      break;
    case "custom": {
      const form = $("manualTimer");
      form.hidden = !form.hidden;
      b.setAttribute("aria-expanded", !form.hidden);
      if (!form.hidden) {
        form.elements.minutes.focus();
        form.elements.minutes.select();
        form.scrollIntoView({block:"nearest"});
      }
      break;
    }
    case "awake":
      keepAwake(b);
      break;
    case "cook":
      cook(current, false);
      break;
    case "overview":
      overview();
      break;
    case "reset":
      go(tab);
      break;
    case "pending":
      pendingOnly = !pendingOnly;
      updateShopping();
      break;
    case "undo":
      if (!previous) return;
      ({ids: menu, guests, withStaple, taste, pins, checked} = previous);
      previous = null;
      render();
      message("已恢复上一次菜单");
      break;
    case "close":
      dialog.close();
      break;
    case "less":
    case "more":
      rememberMenu();
      guests = Math.max(
        1,
        Math.min(8, guests + (d.action === "less" ? -1 : 1)),
      );
      menu = menuFor(today, menu);
      render();
      if (dialog.open) show(current);
      break;
    case "staple":
      rememberMenu();
      withStaple = !withStaple;
      menu = menuFor(today, menu);
      render();
      break;
    case "quick":
    case "shuffle":
      rememberMenu();
      menu = menuFor(today, menu, true, d.action === "quick");
      render();
      if (d.action === "quick") message("新换的菜每道用时不超过 30 分钟");
      break;
    case "basket":
      if (tab && tab !== 3) go(0);
      $("shopping").scrollIntoView({ behavior: "smooth", block: "start" });
      break;
    case "copy":
      copyList();
      break;
    case "loadMore":
      visibleLimit += 24;
      renderCards();
      break;
  }
});
$("shopping").onchange = (e) => {
  let k = e.target.dataset.check;
  if (!k) return;
  checked = e.target.checked ? [...checked, k] : checked.filter((v) => v !== k);
  write(tab === 3 ? "weekChecked" : "checked", checked);
  updateShopping();
};
$("basket").innerHTML = ico("basket", 20) + "买菜清单";
$("undo").innerHTML = ico("undo", 16) + "撤销";
$("quick").innerHTML = ico("clock", 16) + "换快手菜";
$("close").innerHTML = ico("close", 22);
dialog.addEventListener("click", (e) => {
  if (e.target !== dialog) return;
  let r = dialog.getBoundingClientRect();
  if (
    e.clientX < r.left ||
    e.clientX > r.right ||
    e.clientY < r.top ||
    e.clientY > r.bottom
  )
    dialog.close();
});
function syncDate() {
  if (dialog.open && (queue.length || dialog.querySelector(".cooking"))) return;
  if (day() !== today) {
    if(tab===3)setTab(0);
    const record = {day: today, ids: menu};
    today = day(); lastWeek=null; weekChecks=[]; write("weekChecked",[]);
    recent = rememberDay(record);
    skipped = [];
    previous = null;
    progressByDish.clear();
    finished.clear();
    lastDish = null;
    pins = [];
    pendingOnly = false;
    menu = menuFor(today, initialMenu());
    checked = [];
    render();
  }
}
setInterval(syncDate, 30000);
window.addEventListener("focus", syncDate);
render();
drawTimers();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    if (navigator.serviceWorker.controller) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!dialog.open) message("网页已更新，刷新即可使用新版");
      }, {once: true});
    }
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .catch(() => {});
  });
}
