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
  id < 117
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
const options = (label, items) =>
  '<option value="">' +
  label +
  "</option>" +
  items.map((x) => "<option>" + x + "</option>").join("");
$("area").innerHTML = options("菜系或来源", [
  ...new Set(recipes.map((x) => x[8])),
]);
$("flavor").innerHTML = options("全部口味", flavors);
const firstNew = 117;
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
  previous = { ids: [...menu], pins: [...pins], checked: [...checked], guests, taste, withStaple };
  skipped = [...skipped, ...menu].slice(-40);
}
function candidates(k, other, excluded = [], quick = false) {
  let list = sets[k].filter(i => !other.includes(i) && !excluded.includes(i) &&
    (!quick || (recipes[i][1] > 0 && recipes[i][1] <= 30)));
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
let menu = menuFor(today, sameDay ? saved.ids : []),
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
  write("checked", checked);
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
function photo(id) {
  const name = recipes[id][0];
  const file = (id >= firstNew ? dishPhotos : sourceRecipes)[name]?.[0];
  if (file) return `<img alt="${name}" src="${file}">`;
  const pos = (id % 3) * 50 + "% " + Math.floor((id % 9) / 3) * 50 + "%";
  return `<span class="photo f${Math.floor(id / 9)}" style="background-position:${pos}"></span>`;
}
function card(id) {
  let [title, time, level] = recipes[id],
    cat = category(id),
    liked = fav.includes(id),
    pinned = pins.includes(id);
  const pin = tab ? "" : `<button class="pin" data-pin="${id}" aria-pressed="${pinned}"
    aria-label="${pinned ? "取消保留" : "保留"}${title}">${ico("pin",16,pinned)}${pinned ? "已保留" : "保留"}</button>`;
  return (
    '<article class="card"><button class="cover" aria-label="查看' +
    title +
    '做法" data-open="' +
    id +
    '">' +
    photo(id) +
    '<span class="badge"><i style="background:' +
    colors[cat] +
    '"></i>' +
    categories[cat] +
    '</span></button><button aria-label="' +
    (liked ? "取消收藏" : "收藏") +
    title +
    '" aria-pressed="' +
    liked +
    '" class="heart ' +
    (liked ? "liked" : "") +
    '" data-fav="' +
    id +
    '">' +
    ico("heart", 21, liked) +
    '</button><div class="body"><div class="row"><h2><button data-open="' +
    id +
    '">' +
    title +
    "</button></h2>" +
    (tab || pinned
      ? ""
      : '<button class="swap" aria-label="更换' +
        title +
        '" data-swap="' +
        menu.indexOf(id) +
        '">' +
        ico("change", 16) +
        "换一道</button>") +
    '</div><div class="meta">' +
    (id >= firstNew ? [recipes[id][12] || recipes[id][9], ...mainFoods[id]].filter(Boolean).join(" · ") :
ico("clock", 16) +
    time +
    ' 分钟<i class="sep"></i>' +
    ico("chef", 17) +
    level +
    '<i class="sep"></i>' +
    recipes[id][9]) +
    '</div><div class="cardActions">' + pin + '<button class="tutorial" data-open="' +
    id +
    '">' +
    ico("book", 18) +
    "查看做法</button></div></div></article>"
  );
}
function normalizeSearch(s) {
  return s.normalize("NFKC").toLowerCase()
    .replace(/西红柿/g, "番茄").replace(/马铃薯|洋芋/g, "土豆")
    .replace(/卷心菜|圆白菜|洋白菜|高丽菜|包心菜/g, "包菜")
    .replace(/西蓝花/g, "西兰花").replace(/青瓜/g, "黄瓜")
    .replace(/花椰菜|菜花/g, "花菜").replace(/空心菜/g, "蕹菜")
    .replace(/大虾仁/g, "虾仁").replace(/肉沫/g, "肉末");
}
const searchIndex = recipes.map((r,i) => normalizeSearch(
  [r[0], r[8], r[9], r[12], ...foods[i].map(x => x.name)].join(" ")
));
function renderCards(reset = false) {
  if (reset === true) visibleLimit = 24;
  const terms = normalizeSearch($("search").value).split(/[\s,、+;]+/).filter(Boolean);
  let list = !tab
    ? menu
    : (tab === 1 ? recipes.map((_, i) => i) : fav).filter((i) => {
        let r = recipes[i];
        return (
          (!$("onlyNew").checked || i >= firstNew) &&
          (!filter ||
            (filter === categories.length + 1 && r[1] != null && r[1] <= 15) ||
            filter === category(i) + 1) &&
          (!$("area").value || r[8] === $("area").value) &&
          (!$("flavor").value || r[9] === $("flavor").value) &&
          terms.every(t => searchIndex[i].includes(t))
        );
      });
  $("cards").classList.toggle("four", !tab && [4,8].includes(menu.length));
  $("cards").classList.toggle("two", !tab && menu.length === 2);
  if (tab) $("matches").textContent = list.length <= visibleLimit
    ? "共 " + list.length + " 道" : "显示 " + visibleLimit + " / " + list.length + " 道";
  $("reset").hidden = !(terms.length || filter || $("area").value || $("flavor").value || $("onlyNew").checked);
  $("loadMore").hidden = !tab || list.length <= visibleLimit;
  $("cards").innerHTML =
    list.slice(0, tab ? visibleLimit : undefined).map(card).join("") ||
    '<div class="empty">' +
      ico("heart", 34) +
      "<p>" +
      (tab === 2 && !fav.length
        ? "点菜品照片上的爱心，把喜欢的菜存到这里。"
        : "没有找到匹配的菜，试试换个食材。") +
      (tab === 2 && fav.length
        ? '</p><button class="primary" data-action="reset">查看全部收藏</button></div>'
        : '</p><button class="primary" data-tab="1">浏览全部菜谱</button></div>');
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
// Combine like units only. Keep ranges and compound measures as written.
function combinedAmount(parts) {
  const totals = new Map(), rest = [];
  for (const part of parts) {
    const m = part.match(/^(\d+(?:\.\d+)?)(?:[-至](\d+))?(克|毫升|个|支|片|条|朵|根|瓣|张|颗|块|大匙|茶匙|汤匙)$/);
    if (m) {
      const [,low,high = low,unit] = m;
      const [a,b] = totals.get(unit) || [0,0];
      totals.set(unit, [a + Number(low), b + Number(high)]);
    } else if (part !== "按需" || !rest.includes(part)) rest.push(part);
  }
  return [...Array.from(totals, ([u,[a,b]]) =>
    +a.toFixed(3) + (a === b ? "" : "-" + +b.toFixed(3)) + u), ...rest].join(" + ");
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
  const [a,b] = groceryList(menu), all = a.concat(b);
  // Earlier versions saved some grocery checks by name before measures were available.
  const prepared = new Set(checked.map(key => key.replace("约 ", "约")));
  checked = all.filter(x => prepared.has(x.key) || prepared.has(x.name + "看做法")).map(x => x.key);
  const open = $("shopping").querySelector("details")?.open;
  $("shopping").innerHTML = `
    <div class="row"><h2>${ico("basket", 24)}买菜清单</h2>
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
    <button data-action="meal" class="primary" id="cookAfterShopping"></button>`;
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
function render() {
  let date = new Date(today * 86400000);
  $("date").innerHTML = tab
    ? ico("book") +
      "各地家常菜 · " +
      (tab === 1 ? recipes.length : fav.length) +
      " 道"
    : ico("date") +
      (date.getUTCMonth() + 1) +
      "月" +
      date.getUTCDate() +
      "日　星期" +
      "日一二三四五六"[date.getUTCDay()];
  document.querySelector("h1").innerHTML = [
    "今天<span>烧点啥</span>？",
    "家常菜谱",
    "我的收藏",
  ][tab];
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => b.classList.toggle("on", tab === i));
  document.querySelector(".people").innerHTML = members();
  $("menuBar").hidden = !!tab;
  $("undo").hidden = !previous;
  $("shuffle").disabled = menu.every(id => pins.includes(id));
  $("quick").disabled = $("shuffle").disabled;
  $("shuffle").innerHTML = ico("change", 18) + (pins.length ? "换其他菜" : "换一桌");
  $("menuCount").innerHTML = "<span>" + guests + " 人 · " + (menu.length - Number(withStaple)) + " 道菜" +
    (withStaple ? " ＋ 主食" : "") + (pins.length ? '<span class="held"> · 已保留 ' + pins.length + " 道</span>" : "") + "</span>";
  $("shuffle").hidden = !!tab;
  $("meal").hidden = !!tab;
  $("pick").hidden = !!tab;
  $("staple").hidden = !!tab;
  $("staple").setAttribute("aria-pressed", String(withStaple));
  $("staple").innerHTML =
    ico(withStaple ? "minus" : "plus", 17) +
    (withStaple ? "去掉主食" : "加一道主食");
  $("taste").innerHTML = ["不限", ...flavors]
    .map(
      (t) =>
        '<button data-taste="' +
        t +
        '" aria-pressed="' +
        (t === taste) +
        '">' +
        t +
        "</button>",
    )
    .join("");
  $("filters").hidden = !tab;
  $("shopping").hidden = !!tab;
  $("types").innerHTML = ["全部", ...categories, "15分钟内"]
    .map(
      (name, i) =>
        '<button class="' +
        (filter === i ? "on" : "") +
        '" data-cat="' +
        i +
        '">' +
        name +
        "</button>",
    )
    .join("");
  renderCards();
  if (!tab) shopping();
  reflectMeal();
  persist();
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
    ? (sourceRecipes[name] ? "参考与图片 · HowToCook" : "")
    : dishPhotos[name][1].replace("图片与做法", "参考与图片").replace("同名菜实拍", "参考与图片");
  const portions = detailed ? '<div class="people">' + members() + '</div>' : '';
  const position = progressByDish.get(id) || 0;
  const lines = steps.split("|");
  const method = lines.map((s, i) =>
    '<li class="step"><b aria-hidden="true">' + (i + 1) + '</b><div>' + s + '</div></li>'
  ).join("");
  const note = detailed ? desc + " · " + time + " 分钟" :
    (foods[id].some(x => x.measure) ? "用量为原菜谱参考值，可按人数调整" : "");
  $("detail").innerHTML = `<div class="cover">${photo(id)}
      <button class="detailHeart ${liked ? "liked" : ""}" data-fav="${id}" aria-pressed="${liked}">
        ${ico("heart", 20, liked)}${liked ? "已收藏" : "收藏"}
      </button>
    </div>
    <div class="inside">
      <h2 id="dishName">${name}</h2>
      <button class="cookStart" data-action="cook">${ico("chef",21)}
        ${position ? "继续第 " + (position+1) + " 步" : "分步跟做"}
        <span>大字模式 · 共 ${lines.length} 步</span>${ico("next",17)}
      </button>
      <div class="row"><h3>食材与调料</h3>${portions}</div>
      ${note ? "<p class='portionNote'>" + note + "</p>" : ""}
      ${ingredientTable(id)}
      <h3>烹饪步骤</h3>
      <ol class="method">${method}</ol>
      ${detailed && tip ? '<div class="tip"><b>灶头小窍门</b>'+tip+'</div>' : ""}
      ${!detailed && tip ? '<small class="credit">'+tip+'</small>' : ""}
      ${credit ? '<small class="credit">'+credit+'</small>' : ""}
      <button class="primary" data-add="${id}">${action}</button>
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
function go(i) {
  $("onlyNew").checked = false;
  $("area").value = $("flavor").value = "";
  tab = i;
  filter = 0;
  visibleLimit = 24;
  $("search").value = "";
  render();
  window.scrollTo(0, 0);
}
function swap(index) {
  const choices = candidates(category(menu[index]), menu);
  menu[index] = choices[Math.floor(Math.random() * choices.length)];
}
async function copyList() {
  let lines = [
    "今天的菜单（" + guests + " 人份）",
    menu.map((i) => recipes[i][0]).join("、"),
  ];
  const groups = groceryList(menu);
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
  if (!b) return;
  let d = b.dataset;
  if (d.dish != null) return switchDish(+d.dish);
  if (d.redo != null) {
    finished.delete(+d.redo);
    return cook(+d.redo, true);
  }
  if (d.seconds != null) return changeTimer(current, "start", +d.seconds);
  if (d.pause != null) return changeTimer(+d.pause, "pause");
  if (d.stop != null) return changeTimer(+d.stop, "stop");
  if (d.taste) {
    if (taste === d.taste) return;
    rememberMenu();
    taste = d.taste;
    menu = menuFor(today, menu, true);
    render();
    return;
  }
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
  if (d.fav != null) {
    let id = +d.fav;
    fav = fav.includes(id) ? fav.filter((v) => v !== id) : [id, ...fav];
    renderCards();
    persist();
    if (dialog.open) show(id);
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
      if (tab) go(0);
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
  write("checked", checked);
  updateShopping();
};
$("onlyNew").onchange = () => renderCards(true);
$("search").oninput = () => renderCards(true);
$("area").onchange = $("flavor").onchange = () => renderCards(true);
$("searchbox").insertAdjacentHTML("afterbegin", ico("search"));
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
    const record = {day: today, ids: menu};
    today = day();
    recent = rememberDay(record);
    skipped = [];
    previous = null;
    progressByDish.clear();
    finished.clear();
    lastDish = null;
    pins = [];
    pendingOnly = false;
    menu = menuFor(today);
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
