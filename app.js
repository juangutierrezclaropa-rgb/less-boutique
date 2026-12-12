// ====== Productos (tomados del Catálogo LESS Boutique) ======
// Para agregar o cambiar productos, edita esta lista.
const WHATSAPP = "50575484877";

const PRODUCTS = [
  { id: 1,  name: "Conjunto Satin",                       cat: "Damas",  sizes: ["M","L","XL"],        price: 980,  img: "img/p01.jpg" },
  { id: 2,  name: "Enterizo",                             cat: "Damas",  sizes: ["M","L","XL"],        price: 850,  img: "img/p02.jpg" },
  { id: 3,  name: "Conjunto Short",                       cat: "Damas",  sizes: ["M","L","XL"],        price: 880,  img: "img/p03.jpg" },
  { id: 4,  name: "Conjunto Short Plus",                  cat: "Damas",  sizes: ["XL","2XL","3XL"],    price: 1060, img: "img/p04.jpg" },
  { id: 5,  name: "Blusa Asimétrica con Encaje",          cat: "Damas",  sizes: ["S","M","L"],         price: 410,  img: "img/p05.jpg" },
  { id: 6,  name: "Camisa Casual",                        cat: "Hombre", sizes: ["S","M","L"],         price: 590,  img: "img/p06.jpg" },
  { id: 7,  name: "Camiseta Nasa - Moon",                 cat: "Hombre", sizes: ["M","XL"],            price: 440,  img: "img/p07.jpg" },
  { id: 8,  name: "Camiseta DC - Batman",                 cat: "Hombre", sizes: ["M","L","XL"],        price: 430,  img: "img/p08.jpg" },
  { id: 9,  name: "Camiseta Anime",                       cat: "Hombre", sizes: ["S","M","L","XL"],    price: 420,  img: "img/p09.jpg" },
  { id: 10, name: "Camiseta Marvel - Spiderman",          cat: "Hombre", sizes: ["M","L","XL"],        price: 430,  img: "img/p10.jpg" },
  { id: 11, name: "Camiseta Marvel - Spiderman Juvenil",  cat: "Hombre", sizes: ["14","16","18","M"],  price: 390,  img: "img/p11.jpg" },
  { id: 12, name: "Conjunto Versátil",                    cat: "Hombre", sizes: ["M","L","XL"],        price: 660,  img: "img/p12.jpg" },
  { id: 13, name: "Conjunto Casual Negro",                cat: "Hombre", sizes: ["M","L","XL"],        price: 660,  img: "img/p13.jpg" },
  { id: 14, name: "Conjunto Casual Azul",                 cat: "Hombre", sizes: ["S","M","L"],         price: 600,  img: "img/p14.jpg" },
];

const $ = s => document.querySelector(s);
const money = n => "C$" + n.toLocaleString("en-US");
const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;

let state = { cat: "Todos", q: "", sort: "" };
let bag = JSON.parse(localStorage.getItem("less-bag") || "[]");

// ====== Catálogo ======
function render() {
  let list = PRODUCTS.filter(p =>
    (state.cat === "Todos" || p.cat === state.cat) &&
    p.name.toLowerCase().includes(state.q.toLowerCase()));
  if (state.sort === "asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "desc") list.sort((a, b) => b.price - a.price);

  $("#grid").innerHTML = list.map((p, i) => `
    <article class="card" data-id="${p.id}" style="animation-delay:${i * 45}ms">
      <div class="card-img">
        <img src="${p.img}" alt="${p.name}" loading="lazy">
        <span class="tag">${p.cat}</span>
      </div>
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="card-sizes">Tallas: ${p.sizes.join(" / ")}</p>
        <div class="card-foot">
          <span class="price">${money(p.price)}</span>
          <span class="mini">Ver más</span>
        </div>
      </div>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
}

function setCat(cat) {
  state.cat = cat;
  document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
  render();
}

$("#chips").addEventListener("click", e => { if (e.target.dataset.cat) setCat(e.target.dataset.cat); });
document.querySelectorAll("[data-go]").forEach(a => a.addEventListener("click", () => setCat(a.dataset.go)));
$("#search").addEventListener("input", e => { state.q = e.target.value; render(); });
$("#sort").addEventListener("change", e => { state.sort = e.target.value; render(); });
$("#grid").addEventListener("click", e => {
  const card = e.target.closest(".card");
  if (card) openProduct(+card.dataset.id);
});

// ====== Detalle ======
let current = null, size = null;
function openProduct(id) {
  current = PRODUCTS.find(p => p.id === id);
  size = null;
  $("#mImg").src = current.img;
  $("#mImg").alt = current.name;
  $("#mCat").textContent = current.cat;
  $("#mName").textContent = current.name;
  $("#mPrice").textContent = money(current.price);
  $("#mSizes").innerHTML = current.sizes.map(s => `<button class="size" data-s="${s}">${s}</button>`).join("");
  updateWa();
  $("#modal").hidden = false;
  document.body.style.overflow = "hidden";
}
function updateWa() {
  $("#mWa").href = waLink(`Hola LESS Boutique 👋 Me interesa: ${current.name}${size ? " talla " + size : ""} (${money(current.price)}). ¿Está disponible?`);
}
$("#mSizes").addEventListener("click", e => {
  if (!e.target.dataset.s) return;
  size = e.target.dataset.s;
  document.querySelectorAll(".size").forEach(b => b.classList.toggle("sel", b === e.target));
  updateWa();
});
$("#mAdd").addEventListener("click", () => {
  if (!size) return toast("Elige una talla primero");
  addToBag(current, size);
  closeAll();
});
function addToBag(p, s) {
  const item = bag.find(b => b.id === p.id && b.size === s);
  item ? item.qty++ : bag.push({ id: p.id, size: s, qty: 1 });
  saveBag();
  toast(`${p.name} (${s}) agregado ✓`);
  $("#bagCount").classList.remove("bump"); void $("#bagCount").offsetWidth; $("#bagCount").classList.add("bump");
}

// ====== Bolsa ======
function saveBag() { localStorage.setItem("less-bag", JSON.stringify(bag)); renderBag(); }
function renderBag() {
  $("#bagCount").textContent = bag.reduce((n, b) => n + b.qty, 0);
  let total = 0;
  $("#bagList").innerHTML = bag.length ? bag.map((b, i) => {
    const p = PRODUCTS.find(x => x.id === b.id);
    total += p.price * b.qty;
    return `<li>
      <img src="${p.img}" alt="">
      <div><b>${p.name}</b><small>Talla ${b.size} · ${money(p.price)}</small></div>
      <div class="qty"><button data-i="${i}" data-d="-1">−</button>${b.qty}<button data-i="${i}" data-d="1">+</button></div>
    </li>`;
  }).join("") : `<li class="bag-empty">Tu pedido está vacío</li>`;
  $("#bagTotal").textContent = money(total);
  const lines = bag.map(b => {
    const p = PRODUCTS.find(x => x.id === b.id);
    return `• ${b.qty} x ${p.name} (talla ${b.size}) - ${money(p.price * b.qty)}`;
  });
  $("#bagSend").href = waLink(`Hola LESS Boutique 👋 Quiero hacer este pedido:\n${lines.join("\n")}\nTotal: ${money(total)}`);
}
$("#bagList").addEventListener("click", e => {
  const i = e.target.dataset.i;
  if (i === undefined) return;
  bag[i].qty += +e.target.dataset.d;
  if (bag[i].qty <= 0) bag.splice(i, 1);
  saveBag();
});
$("#bagBtn").addEventListener("click", () => { $("#drawer").hidden = false; document.body.style.overflow = "hidden"; });

// ====== Utilidades ======
function closeAll() { $("#modal").hidden = true; $("#drawer").hidden = true; document.body.style.overflow = ""; }
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeAll));
[$("#modal"), $("#drawer")].forEach(m => m.addEventListener("click", e => { if (e.target === m) closeAll(); }));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
let tt;
function toast(msg) {
  $("#toast").textContent = msg;
  $("#toast").classList.add("show");
  clearTimeout(tt); tt = setTimeout(() => $("#toast").classList.remove("show"), 2200);
}

// ====== Prueba el look (carrusel) ======
let look = { cat: "Todos", i: 0, size: null };
const lookList = () => PRODUCTS.filter(p => look.cat === "Todos" || p.cat === look.cat);

function buildLook() {
  const list = lookList();
  $("#track").innerHTML = list.map((p, k) =>
    `<div class="look-item" data-k="${k}"><img src="${p.img}" alt="${p.name}"></div>`).join("");
  $("#dots").innerHTML = list.map((_, k) => `<button data-k="${k}" aria-label="Prenda ${k + 1}"></button>`).join("");
  look.i = Math.min(look.i, list.length - 1);
  layoutLook();
}
function layoutLook() {
  const list = lookList(), n = list.length, mobile = innerWidth < 900;
  const gap = mobile ? 52 : 62;
  document.querySelectorAll(".look-item").forEach(el => {
    let o = +el.dataset.k - look.i;
    if (o > n / 2) o -= n; if (o < -n / 2) o += n;  // carrusel infinito
    const a = Math.abs(o);
    el.style.transform = `translate(-50%,-50%) translateX(${o * gap}%) scale(${a ? Math.max(.55, .82 - (a - 1) * .12) : 1})`;
    el.style.filter = a ? `blur(${Math.min(a * 2.5, 7)}px) saturate(.85)` : "none";
    el.style.opacity = a > 3 ? 0 : 1 - a * .12;
    el.style.zIndex = 20 - a;
    el.classList.toggle("center", a === 0);
  });
  document.querySelectorAll("#dots button").forEach((d, k) => d.classList.toggle("on", k === look.i));
  look.size = null;
  renderPanel();
}
function renderPanel() {
  const list = lookList(), p = list[look.i];
  const sug = [1, 2, 3].map(d => list[(look.i + d) % list.length]).filter(x => x !== p);
  $("#lookPanel").innerHTML = `
    <p class="lp-title">En este look</p>
    <div class="lp-main">
      <img src="${p.img}" alt="">
      <div><small>${p.cat}</small><h4>${p.name}</h4><span class="price">${money(p.price)}</span></div>
    </div>
    <div>
      <p class="lp-title" style="margin-bottom:.5rem">Talla</p>
      <div class="lp-sizes">${p.sizes.map(s => `<button class="size${s === look.size ? " sel" : ""}" data-s="${s}">${s}</button>`).join("")}</div>
    </div>
    <div class="lp-sug">
      <p class="lp-title">Combínalo con</p>
      <div class="lp-sug-list">${sug.map(x => `<button data-id="${x.id}"><img src="${x.img}" alt=""><span>${x.name}</span><b>${money(x.price)}</b></button>`).join("")}</div>
    </div>
    <button class="btn block" id="lookAdd">Agregar al pedido</button>`;
}
function go(d) { const n = lookList().length; look.i = (look.i + d + n) % n; layoutLook(); }

$("#prev").addEventListener("click", () => go(-1));
$("#next").addEventListener("click", () => go(1));
$("#dots").addEventListener("click", e => { if (e.target.dataset.k) { look.i = +e.target.dataset.k; layoutLook(); } });
$("#track").addEventListener("click", e => {
  const el = e.target.closest(".look-item"); if (!el || moved) return;
  const k = +el.dataset.k;
  if (k === look.i) openProduct(lookList()[k].id); else { look.i = k; layoutLook(); }
});
$("#lookChips").addEventListener("click", e => {
  if (!e.target.dataset.cat) return;
  look.cat = e.target.dataset.cat; look.i = 0;
  document.querySelectorAll("#lookChips .chip").forEach(c => c.classList.toggle("active", c === e.target));
  buildLook();
});
$("#lookPanel").addEventListener("click", e => {
  const s = e.target.closest(".size"), sg = e.target.closest("[data-id]");
  if (s) { look.size = s.dataset.s; renderPanel(); }
  else if (sg) { look.i = lookList().findIndex(p => p.id === +sg.dataset.id); layoutLook(); }
  else if (e.target.id === "lookAdd") {
    if (!look.size) return toast("Elige una talla primero");
    addToBag(lookList()[look.i], look.size);
  }
});
// deslizar con el dedo o el mouse
let sx = null, moved = false;
$("#stage").addEventListener("pointerdown", e => { sx = e.clientX; moved = false; });
$("#stage").addEventListener("pointerup", e => {
  if (sx === null) return;
  const dx = e.clientX - sx; sx = null;
  if (Math.abs(dx) > 40) { moved = true; go(dx < 0 ? 1 : -1); setTimeout(() => moved = false, 50); }
});
document.addEventListener("keydown", e => {
  if (!$("#modal").hidden || !$("#drawer").hidden) return;
  const r = $("#stage").getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }
});
addEventListener("resize", layoutLook);

// ====== Stands temáticos ======
// Para poner tus propias imágenes de cada colección, guárdalas como
// img/stands/marvel.jpg, img/stands/dc.jpg o img/stands/anime.jpg (si no existen, no se muestran).
const STANDS = [
  { key: "marvel", kicker: "Mini stand", title: "Colección Marvel", ids: [10, 11],
    text: "Para los fans del trepamuros: camisetas para adulto y juvenil con detalle bordado.",
    deco: `<div class="deco boom" style="right:6%;top:6%">¡POW!</div>
           <svg class="deco web" style="left:-40px;bottom:-40px;width:320px" viewBox="0 0 200 200" fill="none" stroke="#fff" stroke-width="1.4">
             ${[30,60,90,120,150].map(r=>`<path d="M0 200 A${r} ${r} 0 0 1 ${r} 200" transform="rotate(-90 0 200)"/>`).join("")}
             ${[0,18,36,54,72,90].map(a=>`<line x1="0" y1="200" x2="${200*Math.cos(a*Math.PI/180)}" y2="${200-200*Math.sin(a*Math.PI/180)}"/>`).join("")}
           </svg>` },
  { key: "dc", kicker: "Mini stand", title: "Colección DC", ids: [8],
    text: "La noche es tuya. Camiseta negra con emblema clásico, ideal para combinar con todo.",
    deco: `<div class="deco rain"></div><div class="deco beam"></div>
           <svg class="deco city" viewBox="0 0 1200 120" preserveAspectRatio="none"><path fill="#04060b" d="M0 120V70h40V40h30v30h20V20h50v50h30V55h40v15h25V30h35v40h40V10h45v60h30V45h50v25h30V35h40v35h25V15h55v55h35V50h45v20h30V25h40v45h50V40h35v30h25V5h45v65h40V45h50v25h30V30h40v40h35V55h40v15h30V20h50v50h40V60h30v60Z"/></svg>` },
  { key: "anime", kicker: "Mini stand", title: "Colección Anime", ids: [9],
    text: "Inspirada en los cazadores de demonios. Camiseta negra con los personajes en estilo chibi.",
    deco: `<div class="deco kanji">鬼刃</div><div class="deco slash"></div>
           ${Array.from({length:14},(_,i)=>`<span class="deco petal" style="left:${(i*37)%100}%;animation-duration:${6+(i%5)}s;animation-delay:${-i*0.9}s"></span>`).join("")}` },
];

function renderStands() {
  $("#standsWrap").innerHTML = STANDS.map(st => {
    const items = st.ids.map(id => PRODUCTS.find(p => p.id === id));
    return `<article class="stand ${st.key}">
      ${st.deco}
      <div class="stand-info">
        <span class="stand-kicker">${st.kicker}</span>
        <h3>${st.title}</h3>
        <p>${st.text}</p>
        <div class="stand-banner"><img src="img/stands/${st.key}.jpg" alt="" onerror="this.parentNode.remove()"></div>
      </div>
      <div class="stand-items">${items.map(p => `
        <button class="s-card" data-id="${p.id}">
          <div class="ph"><img src="${p.img}" alt="${p.name}" loading="lazy"></div>
          <div class="info"><h4>${p.name}</h4>
            <div class="row"><span class="pr">${money(p.price)}</span><span>Tallas ${p.sizes.join(" / ")}</span></div>
          </div>
        </button>`).join("")}
      </div>
    </article>`;
  }).join("");
}
$("#standsWrap").addEventListener("click", e => { const c = e.target.closest(".s-card"); if (c) openProduct(+c.dataset.id); });

renderStands();
buildLook();
render();
renderBag();
