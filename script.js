/* ==========================================================
KeceDESAINMart v2 - Logika toko
========================================================== */

/* ---------- Konfigurasi ---------- */
// Ganti dengan nomor WhatsApp toko Anda (format 62..., tanpa tanda +)
const WA_NUMBER = "6285810432018";
const PRICE = 5000;

/* ---------- Data produk ---------- */
const products = [
  { id: 1,  name: "Tengkorak Helm",  emoji: "💀", category: "Sangar",   bg: "#C6FF00" },
  { id: 2,  name: "Petir Turbo",     emoji: "⚡", category: "Otomotif", bg: "#FF5A1F" },
  { id: 3,  name: "Gigi Mesin",      emoji: "⚙️", category: "Otomotif", bg: "#6F8CA3" },
  { id: 4,  name: "Motor Gede",      emoji: "🏍️", category: "Otomotif", bg: "#F2F2F2" },
  { id: 5,  name: "Robot Tempur",    emoji: "🤖", category: "Gaming",   bg: "#4FD1E8" },
  { id: 6,  name: "Joystick Retro",  emoji: "🎮", category: "Gaming",   bg: "#C6FF00" },
  { id: 7,  name: "Api Neraka",      emoji: "🔥", category: "Sangar",   bg: "#FF5A1F" },
  { id: 8,  name: "Serigala Malam",  emoji: "🐺", category: "Alam",     bg: "#6F8CA3" },
  { id: 9,  name: "Elang Tajam",     emoji: "🦅", category: "Alam",     bg: "#E8B04A" },
  { id: 10, name: "Gunung Kabut",    emoji: "⛰️", category: "Alam",     bg: "#F2F2F2" },
  { id: 11, name: "Roket Meluncur",  emoji: "🚀", category: "Gaming",   bg: "#FF5A1F" },
  { id: 12, name: "Kunci Inggris",   emoji: "🔧", category: "Otomotif", bg: "#C6FF00" }
];

const categories = ["Semua", "Otomotif", "Gaming", "Alam", "Sangar"];

/* ---------- State ---------- */
let currentCategory = "Semua";
const cart = {}; // { idProduk: jumlah }

/* ---------- Helper ---------- */
const $ = (id) => document.getElementById(id);

const formatRupiah = (n) => "Rp" + n.toLocaleString("id-ID");

const findProduct = (id) => products.find((p) => p.id === Number(id));

/* ---------- Render: filter kategori ---------- */
function renderFilters() {
  $("filters").innerHTML = categories
    .map((c) => `
      <button class="chip" aria-pressed="${c === currentCategory}" data-category="${c}">${c}</button>
    `)
    .join("");
}

/* ---------- Render: katalog produk ---------- */
function renderGrid() {
  const visible = products.filter(
    (p) => currentCategory === "Semua" || p.category === currentCategory
  );

  $("grid").innerHTML = visible
    .map((p) => {
      const rotation = ((p.id * 7) % 9) - 4; // kemiringan stiker, deterministik
      return `
        <article class="item">
          <div class="st" style="background:${p.bg};transform:rotate(${rotation}deg)">${p.emoji}</div>
          <h3>${p.name}</h3>
          <small>${p.category}</small>
          <div class="price">${formatRupiah(PRICE)}</div>
          <button class="add" data-id="${p.id}">Tambah ke keranjang</button>
        </article>
      `;
    })
    .join("");
}

/* ---------- Render: keranjang ---------- */
function renderCart() {
  const ids = Object.keys(cart);
  let totalQty = 0;
  let totalPrice = 0;

  if (ids.length) {
    $("lines").innerHTML = ids
      .map((id) => {
        const p = findProduct(id);
        const qty = cart[id];
        totalQty += qty;
        totalPrice += qty * PRICE;

        return `
          <div class="line">
            <span class="e">${p.emoji}</span>
            <div class="n">${p.name}<small>${formatRupiah(PRICE)}</small></div>
            <div class="qty">
              <button data-minus="${id}" aria-label="Kurangi">−</button>
              <span>${qty}</span>
              <button data-plus="${id}" aria-label="Tambah">+</button>
            </div>
          </div>
        `;
      })
      .join("");
  } else {
    $("lines").innerHTML =
      '<p class="empty">Keranjang masih kosong. Pilih stiker dulu.</p>';
  }

  $("count").textContent = totalQty;
  $("total").textContent = formatRupiah(totalPrice);
  updateWhatsAppLink(ids, totalQty, totalPrice);
}

/* ---------- Tombol pesan WhatsApp ---------- */
function updateWhatsAppLink(ids, totalQty, totalPrice) {
  const wa = $("wa");

  if (!totalQty) {
    wa.href = "#";
    wa.setAttribute("aria-disabled", "true");
    return;
  }

  const items = ids.map((id) => `- ${findProduct(id).name} x${cart[id]}`).join("\n");
  const message =
    "Halo KeceDESAINMart, saya mau pesan:\n" +
    items +
    `\nTotal: ${formatRupiah(totalPrice)}\n` +
    "Mohon info ongkir dan cara bayar.";

  wa.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  wa.setAttribute("aria-disabled", "false");
}

/* ---------- Toast (notifikasi kecil) ---------- */
let toastTimer;

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1400);
}

/* ---------- Event listener ---------- */
// Pilih kategori
$("filters").addEventListener("click", (e) => {
  const category = e.target.dataset.category;
  if (!category) return;

  currentCategory = category;
  renderFilters();
  renderGrid();
});

// Tambah produk ke keranjang
$("grid").addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  showToast("Masuk keranjang");
});

// Ubah jumlah di keranjang
$("lines").addEventListener("click", (e) => {
  const plus = e.target.dataset.plus;
  const minus = e.target.dataset.minus;

  if (plus) cart[plus]++;
  if (minus) {
    cart[minus]--;
    if (cart[minus] < 1) delete cart[minus];
  }
  renderCart();
});

// Buka / tutup keranjang
$("openCart").addEventListener("click", () => $("drawer").classList.add("open"));
$("closeCart").addEventListener("click", () => $("drawer").classList.remove("open"));

/* ---------- Inisialisasi ---------- */
renderFilters();
renderGrid();
renderCart();
