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
let withStaple = read("withStaple", false);
const sets = categories
  .map((_, k) => k)
  .map((k) => recipes.map((r, i) => i).filter((i) => category(i) === k));
function candidates(k, other, excluded = []) {
  let list = sets[k].filter(i => !other.includes(i) && !excluded.includes(i));
  let preferred = taste==="不限" ? [] : list.filter((i) => recipes[i][9] === taste);
  if (preferred.length) list = preferred;
  else if (taste !== "不限") {
    const mild = list.filter((i) => recipes[i][9] !== "香辣");
    if (mild.length) list = mild;
  }
  let used = other
    .flatMap((i) => parse(recipes[i][4]).map((x) => x.name))
    .filter((n) => !["小葱", "姜", "蒜", "葱", "干辣椒", "小米椒"].includes(n));
  let diff = list.filter(
    (i) => !parse(recipes[i][4]).some((x) => used.includes(x.name)),
  );
  return diff.length ? diff : list;
}
// Alternate meat and vegetables. Soup counts as a dish, staple is optional.
function menuFor(d, keep = [], shuffle = false) {
  const slots = Array.from({length: Math.max(2, guests)}, (_, i) => i % 2);
  if (guests >= 2) slots.push(2);
  else if (!shuffle) {
    const side = keep.find(id => recipes[id] && [1,2].includes(category(id)));
    if (side !== undefined) slots[1] = category(side);
  }
  if (withStaple) slots.push(3);
  const pools = categories.map((_, k) =>
    [...new Set(keep)].filter(id => Number.isInteger(id) && recipes[id] && category(id) === k)
  );
  const ids = slots.map(k => shuffle ? undefined : pools[k].shift());
  const n = d - firstDay;
  slots.forEach((k, i) => {
    if (ids[i] !== undefined) return;
    const choices = candidates(k, ids.filter(Number.isInteger), shuffle ? keep : []);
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
let today = day(),
  saved = read("menu", {}),
  guests = read("guests", 2),
  menu = menuFor(today, saved.day === today && Array.isArray(saved.ids) ? saved.ids : []),
  fav = read("fav", []),
  checked = saved.day === today ? read("checked", []) : [],
  tab = 0,
  filter = 0,
  visibleLimit = 24,
  current = null;
function persist() {
  write("menu", { day: today, ids: menu });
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
    liked = fav.includes(id);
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
    (tab
      ? ""
      : '<button class="swap" aria-label="更换' +
        title +
        '" data-swap="' +
        menu.indexOf(id) +
        '">' +
        ico("change", 16) +
        "换一道</button>") +
    '</div><div class="meta">' +
    (id>=117 ? [recipes[id][12],...recipes[id][4].split(" ").slice(0,2)].filter(Boolean).join(" · ") :
ico("clock", 16) +
    time +
    ' 分钟<i class="sep"></i>' +
    ico("chef", 17) +
    level +
    '<i class="sep"></i>' +
    recipes[id][9]) +
    '</div><button class="tutorial" data-open="' +
    id +
    '">' +
    ico("book", 18) +
    "查看做法</button></div></article>"
  );
}
function renderCards(reset = false) {
  if (reset === true) visibleLimit = 24;
  let q = $("search").value.trim();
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
          [r[0], r[4], r[5], r[8], r[9], r[12]].join(" ").includes(q)
        );
      });
  $("cards").classList.toggle("four", !tab && [4,8].includes(menu.length));
  $("cards").classList.toggle("two", !tab && menu.length === 2);
  if (tab) $("matches").textContent = "显示 " + Math.min(visibleLimit, list.length) + " / " + list.length + " 道";
  $("loadMore").hidden = !tab || list.length <= visibleLimit;
  $("cards").innerHTML =
    list.slice(0, tab ? visibleLimit : undefined).map(card).join("") ||
    '<div class="empty">' +
      ico("heart", 34) +
      "<p>" +
      (tab === 2 && !fav.length
        ? "点菜品照片上的爱心，把喜欢的菜存到这里。"
        : "没有找到匹配的菜，试试换个食材。") +
      '</p><button class="primary" data-tab="1">浏览全部菜谱</button></div>';
}
function parse(s) {
  return s.trim().split(/\s+/).filter(Boolean).map((v) => {
    if (!/\d/.test(v)) return {name:v,n:0,unit:"按原方"};
    let [, name, n, unit] = v.match(/^([^0-9]+)([0-9]+)(.+)$/);
    return { name, n: Number(n), unit };
  });
}
function quantity({ n, unit }) {
  if(unit==="按原方")return unit;
  let a = (n * guests) / 2;
  return (
    (["个", "朵", "瓣", "条", "张"].includes(unit) && a % 1
      ? "约 " + Math.ceil(a)
      : a) + unit
  );
}
function ingredients(ids, k) {
  let map = new Map();
  for (let id of ids)
    for (let x of parse(recipes[id][k])) {
      let key = x.name + x.unit;
      if (map.has(key)) map.get(key).n += x.n;
      else map.set(key, x);
    }
  return Array.from(map.values());
}
function listItems(rows) {
  return rows
    .map((x) => {
      let key = x.name + quantity(x);
      return (
        '<label class="item"><input type="checkbox" data-check="' +
        key +
        '" ' +
        (checked.includes(key) ? "checked" : "") +
        ">" +
        x.name +
        "<span>" +
        quantity(x) +
        "</span></label>"
      );
    })
    .join("");
}
function shopping() {
  let a = ingredients(menu, 4),
    b = ingredients(menu, 5).filter((x) => x.name !== "清水"),
    all = a.concat(b);
  checked = checked.filter((k) => all.some((x) => x.name + quantity(x) === k));
  let show = $("shopping").querySelector("details")?.open;
  $("shopping").innerHTML =
    '<div class="row"><h2>' +
    ico("basket", 24) +
    '买菜清单</h2><div class="subtools"><small id="progress">已备 ' +
    checked.length +
    "/" +
    all.length +
    '</small><button data-action="copy">' +
    ico("copy", 16) +
    '复制清单</button></div></div><div class="items">' +
    listItems(a) +
    "</div><details " +
    (show ? "open" : "") +
    "><summary>调料备忘（" +
    b.length +
    '）</summary><div class="items">' +
    listItems(b) +
    "</div></details>";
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
  $("menuCount").hidden = !!tab;
  $("menuCount").textContent = guests + " 人 · " + (menu.length - Number(withStaple)) + " 道菜" +
    (withStaple ? " ＋ 1 道主食" : "");
  $("shuffle").hidden = !!tab;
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
  persist();
}
function show(id) {
  current = id;
  let [name, time, level, desc, main, extras, steps, tip] = recipes[id],
    liked = fav.includes(id),
    scroll = dialog.open ? document.getElementById("detail").scrollTop : 0;
  const action = menu.includes(id) ? "已在今日菜单 · 返回"
    : category(id) === 3 && !withStaple ? "加入今日菜单，添加主食"
    : "加入今日菜单，替换一道" + categories[category(id)];
  if (id >= firstNew) {
    const r = recipes[id], p = dishPhotos[name];
    const msc = "https://home.meishichina.com/recipe-" + r[13] + ".html";
    const link = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
    $("detail").innerHTML = `<div class="cover">${photo(id)}</div>
      <div class="inside"><div class="row"><h2>${name}</h2>
        <button data-fav="${id}">${liked ? "已收藏" : "收藏"}</button></div>
        <h3>主要食材</h3><p>${main.split(" ").join("、")}</p>
        <a class="source-link" target="_blank" rel="noopener" href="${r[14] || msc}">联网查看图文做法 ↗</a>
        ${r[14] && r[13] ? "<p>" + link(msc,"美食天下同名做法") + "</p>" : ""}
        <p>${r[14] ? p[1] : link(p[2], p[1])}</p>
        <button class="primary" data-add="${id}">${action}</button></div>`;
    if(!dialog.open)dialog.showModal();
    $("detail").scrollTop=scroll; return;
  }
  $("detail").innerHTML =
    '<div class="cover">' +
    photo(id) +
    '</div><div class="inside"><div class="row"><h2>' +
    name +
    '</h2><button class="' +
    (liked ? "liked" : "") +
    '" data-fav="' +
    id +
    '">' +
    ico("heart", 20, liked) +
    (liked ? "已收藏" : "收藏") +
    "</button></div><p>" +
    (sourceRecipes[name] ? '<a target="_blank" rel="noopener" href="'+sourceRecipes[name][1]+'">原作者图文做法 · HowToCook</a> · ' : dishPhotos[name] ? '<a href="https://github.com/Anduin2017/HowToCook/tree/58c1b9af7900a9489c340bca39ef94a9a62314b1/dishes/vegetable_dish/'+name+'" target="_blank" rel="noopener">实拍来源 · HowToCook</a> · ' : "") + desc +
    " · " +
    time +
    ' 分钟</p><div class="row"><h3>食材与调料</h3><div class="people">' +
    members() +
    '</div></div><div class="ingredients">' +
    parse(main + " " + extras)
      .map(
        (x) =>
          '<div class="row">' +
          x.name +
          "<span>" +
          quantity(x) +
          "</span></div>",
      )
      .join("") +
    "</div><h3>烹饪步骤</h3>" +
    steps
      .split("|")
      .map(
        (s, i) =>
          '<div class="step"><b>' + (i + 1) + "</b><div>" + s + "</div></div>",
      )
      .join("") +
    (sourceRecipes[name]?.[2]?.length ? '<details><summary>阅读原作者做法</summary><ol><li>'+sourceRecipes[name][2].join('</li><li>')+'</li></ol></details>' : '') +
    '<div class="tip"><b>灶头小窍门</b>' +
    tip +
    '</div><button class="primary" data-add="' +
    id +
    '">' +
    action +
    "</button></div>";
  if (!dialog.open) dialog.showModal();
  document.getElementById("detail").scrollTop = scroll;
}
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
  for (let k of [4, 5])
    lines.push(
      k === 4 ? "食材" : "调料",
      ...ingredients(menu, k)
        .filter((x) => x.name !== "清水")
        .map(
          (x) =>
            (checked.includes(x.name + quantity(x)) ? "☑ " : "□ ") +
            x.name +
            " " +
            quantity(x),
        ),
    );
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
  if (d.taste) {
    taste = d.taste;
    write("taste", taste);
    menu = menuFor(today);
    render();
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
    swap(+d.swap);
    render();
    return;
  }
  if (d.add != null) {
    let id = +d.add;
    dialog.close();
    if (menu.includes(id)) return go(0);
    if (category(id) === 3) withStaple = true;
    menu = menuFor(today, [id, ...menu]);
    go(0);
    message("已加入今日菜单");
    return;
  }
  switch (d.action) {
    case "close":
      dialog.close();
      break;
    case "less":
    case "more":
      guests = Math.max(
        1,
        Math.min(8, guests + (d.action === "less" ? -1 : 1)),
      );
      menu = menuFor(today, menu);
      render();
      if (dialog.open) show(current);
      break;
    case "staple":
      withStaple = !withStaple;
      menu = menuFor(today, menu);
      render();
      break;
    case "shuffle":
      menu = menuFor(today, menu, true);
      render();
      break;
    case "basket":
      if (tab) go(0);
      $("shopping").scrollIntoView({ behavior: "smooth", block: "center" });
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
  $("progress").innerText =
    "已备 " +
    checked.length +
    "/" +
    document.querySelectorAll("[data-check]").length;
};
$("onlyNew").onchange = () => renderCards(true);
$("search").oninput = () => renderCards(true);
$("area").onchange = $("flavor").onchange = () => renderCards(true);
$("searchbox").insertAdjacentHTML("afterbegin", ico("search"));
$("basket").innerHTML = ico("basket", 20) + "买菜清单";
$("shuffle").innerHTML = ico("change", 18) + "换一桌";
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
  if (day() !== today) {
    today = day();
    menu = menuFor(today);
    checked = [];
    render();
  }
}
setInterval(syncDate, 30000);
window.addEventListener("focus", syncDate);
render();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js", { scope: "./" })
      .catch(() => {});
  });
}
