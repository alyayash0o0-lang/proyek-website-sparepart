// Data kategori, produk awal, promo, testimoni, dan mitra
const daftarKategori = ["Mesin", "Pengereman", "Kelistrikan", "Transmisi", "Ban & Velg", "Pelumas"];
const ikonKategori = ["bi-gear-fill", "bi-disc-fill", "bi-lightning-charge-fill", "bi-link-45deg", "bi-circle", "bi-droplet-fill"];

const dataAwal = [
  { kode: "RV-001", nama: "Busi Standar", merek: "NGK", kategori: "Mesin", harga: 22000, stok: 40, gambar: "img/busi.jpg" },
  { kode: "RV-002", nama: "Kampas Rem Depan", merek: "Aspira", kategori: "Pengereman", harga: 48000, stok: 25, gambar: "img/kampas-rem.jpg" },
  { kode: "RV-003", nama: "Aki Kering 12V 5Ah", merek: "GS Astra", kategori: "Kelistrikan", harga: 235000, stok: 10, gambar: "img/aki.jpg" },
  { kode: "RV-004", nama: "Gear Set", merek: "SSS", kategori: "Transmisi", harga: 185000, stok: 12, gambar: "img/gear-set.jpg" },
  { kode: "RV-005", nama: "Ban Tubeless 90/90-14", merek: "FDR", kategori: "Ban & Velg", harga: 210000, stok: 8, gambar: "img/ban.jpg" },
  { kode: "RV-006", nama: "Oli Mesin Matic 0,8 L", merek: "Federal Oil", kategori: "Pelumas", harga: 52000, stok: 30, gambar: "img/oli.jpg" }
];

const daftarFitur = [
  { ikon: "bi-grid-fill", judul: "Produk lengkap", isi: "Kebutuhan mesin, rem, kelistrikan, transmisi, ban, hingga pelumas tersedia rapi." },
  { ikon: "bi-box-seam-fill", judul: "Stok transparan", isi: "Jumlah unit yang siap kirim tampil langsung pada setiap kartu produk." },
  { ikon: "bi-upc-scan", judul: "Kode produk rapi", isi: "Setiap sparepart memiliki kode unik agar pesanan tidak mudah tertukar." },
  { ikon: "bi-receipt-cutoff", judul: "Nota otomatis", isi: "Subtotal dan total belanja langsung dihitung oleh sistem saat checkout." }
];

const daftarPromo = [
  { tag: "Bonus cek", judul: "Gratis cek aki", isi: "Setiap pembelian aki mendapat pemeriksaan kelistrikan tanpa biaya tambahan.", kategori: 2 },
  { tag: "Paket hemat", judul: "Paket servis ringan", isi: "Oli mesin dan busi dalam satu transaksi agar perawatan motor lebih praktis.", kategori: 5 },
  { tag: "Lebih aman", judul: "Periksa sistem rem", isi: "Ganti kampas rem depan sekaligus pengecekan kondisi piringan dan kaliper.", kategori: 1 }
];

const daftarTestimoni = [
  { nama: "Andi Pratama", peran: "Pemilik motor harian", isi: "Kode produknya jelas, jadi tidak pernah salah pilih tipe busi untuk motor saya." },
  { nama: "Siti Rahma", peran: "Pelanggan bengkel", isi: "Stok yang tampil di website sesuai, pesanan langsung diproses tanpa ribet." },
  { nama: "Rudi Hartono", peran: "Teknisi motor", isi: "Harga transparan dan nota langsung muncul otomatis, sangat membantu saat belanja banyak." }
];

const daftarMitra = [
  { nama: "NGK", logo: "img/logo-ngk.svg" },
  { nama: "Aspira", logo: "img/logo-aspira.svg" },
  { nama: "GS Astra", logo: "img/logo-gs-astra.svg" },
  { nama: "SSS", logo: "img/logo-sss.svg" },
  { nama: "FDR", logo: "img/logo-fdr.svg" },
  { nama: "Federal Oil", logo: "img/logo-federal-oil.svg" }
];

// Penyimpanan sementara aplikasi
let produk = sinkronFotoAwal(muatData("rv_produk", dataAwal));
let transaksi = muatData("rv_transaksi", []);
let keranjang = [];
let indexEdit = -1;
let isAdmin = false;
let timerSkeleton = null;
let timerNav = null;
let halamanAktif = "beranda";

// Ambil dan simpan data ke penyimpanan browser
function muatData(kunci, cadangan) {
  try {
    const hasil = JSON.parse(localStorage.getItem(kunci));
    if (hasil) return hasil;
  } catch (err) {}
  return JSON.parse(JSON.stringify(cadangan));
}

function sinkronFotoAwal(daftar) {
  return daftar.map(function (item) {
    const bawaan = dataAwal.find(function (d) {
      return d.kode === item.kode;
    });
    if (!item.gambar && bawaan) {
      return Object.assign({}, item, { gambar: bawaan.gambar });
    }
    return item;
  });
}

function simpanData() {
  try {
    localStorage.setItem("rv_produk", JSON.stringify(produk));
    localStorage.setItem("rv_transaksi", JSON.stringify(transaksi));
  } catch (err) {
    tampilkanNotif("Data tidak bisa disimpan di browser ini.", "warning");
  }
}

// Fungsi bantu format teks dan notifikasi
function rupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

function aman(teks) {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function cariIndexProduk(kode) {
  return produk.findIndex(function (item) {
    return item.kode === kode;
  });
}

function ambilIkonKategori(kat) {
  const index = daftarKategori.indexOf(kat);
  if (index >= 0) return ikonKategori[index];
  return "bi-box-seam";
}

function tampilPesan(id, teks, warna) {
  document.getElementById(id).innerHTML = '<div class="alert alert-' + warna + ' py-2 small">' + teks + '</div>';
}

function badgeStok(stok) {
  if (stok <= 0) return '<span class="badge-stok badge-stok-habis">Habis</span>';
  if (stok < 10) return '<span class="badge-stok badge-stok-tipis">Menipis (' + stok + ')</span>';
  return '<span class="badge-stok badge-stok-aman">Stok ' + stok + '</span>';
}

function tampilkanNotif(pesan, tipe) {
  if (!tipe) tipe = "success";
  const ikon = tipe === "warning" ? "bi-exclamation-circle-fill text-warning" : "bi-check-circle-fill text-success";
  document.getElementById("isiToast").innerHTML = '<i class="bi ' + ikon + '"></i><span>' + aman(pesan) + '</span>';
  bootstrap.Toast.getOrCreateInstance(document.getElementById("toastNotif"), { delay: 2500 }).show();
}

function salinTeks(teks, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(teks)
      .then(function () {
        tampilkanNotif(label + " disalin: " + teks);
      })
      .catch(function () {
        tampilkanNotif(label + ": " + teks);
      });
  } else {
    tampilkanNotif(label + ": " + teks);
  }
}

// Kerangka loading untuk halaman awal dan perpindahan menu
function buatSkeletonKartu(jumlah) {
  if (!jumlah) jumlah = 3;
  let html = "";
  for (let i = 0; i < jumlah; i++) {
    html += `
      <div class="col-sm-6 col-lg-4">
        <div class="produk-card p-3 h-100 placeholder-glow">
          <div class="skeleton-shimmer rounded-3 mb-3" style="height: 145px;"></div>
          <span class="placeholder col-4 rounded-2 mb-2" style="height: 14px;"></span>
          <span class="placeholder col-8 rounded-2 mb-3" style="height: 20px;"></span>
          <span class="placeholder col-6 rounded-2 mb-3" style="height: 24px;"></span>
          <div class="d-flex gap-2">
            <span class="placeholder col-6 rounded-2" style="height: 32px;"></span>
            <span class="placeholder col-6 rounded-2" style="height: 32px;"></span>
          </div>
        </div>
      </div>`;
  }
  return html;
}

function buatSkeletonHalaman(id) {
  if (id === "beranda") {
    return `
      <div class="skeleton-hero-transisi placeholder-glow">
        <div class="container">
          <div class="row align-items-center g-4">
            <div class="col-lg-7">
              <span class="placeholder col-4 rounded-pill mb-3" style="height: 26px;"></span>
              <span class="placeholder col-10 rounded-2 mb-2" style="height: 44px;"></span>
              <span class="placeholder col-7 rounded-2 mb-4" style="height: 44px;"></span>
              <span class="placeholder col-11 rounded-3" style="height: 52px;"></span>
            </div>
            <div class="col-lg-5 d-none d-lg-block">
              <div class="skeleton-glass rounded-4 p-4">
                <span class="placeholder col-12 rounded-3 mb-2" style="height: 44px;"></span>
                <span class="placeholder col-12 rounded-3 mb-2" style="height: 44px;"></span>
                <span class="placeholder col-12 rounded-3" style="height: 44px;"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="container py-5 placeholder-glow"><div class="row g-4">${buatSkeletonKartu(3)}</div></div>`;
  }
  if (id === "katalog") {
    return '<div class="container py-5 placeholder-glow"><span class="placeholder col-4 rounded-2 mb-4 d-block" style="height: 32px;"></span><div class="row g-4">' + buatSkeletonKartu(6) + '</div></div>';
  }
  let baris = "";
  for (let i = 0; i < 4; i++) {
    baris += '<div class="skeleton-shimmer rounded-2 mb-2" style="height: 44px;"></div>';
  }
  return '<div class="container py-5 placeholder-glow"><span class="placeholder col-4 rounded-2 mb-4 d-block" style="height: 32px;"></span><div class="skeleton-card-box">' + baris + '</div></div>';
}

// Perpindahan halaman lengkap dengan indikator loading
function tampilHalaman(id, pakaiSkeleton) {
  if (pakaiSkeleton === undefined) pakaiSkeleton = true;
  if (!isAdmin && (id === "produk" || id === "laporan")) return;

  const progress = document.getElementById("navProgressBar");
  const wadah = document.getElementById("skeletonHalaman");

  document.getElementById("menuUtama").classList.remove("show");
  document.querySelectorAll(".navbar-rv .nav-link").forEach(function (btn) {
    btn.classList.remove("active");
  });

  const navAktif = document.getElementById("nav-" + id);
  if (navAktif) navAktif.classList.add("active");
  if (timerNav) clearTimeout(timerNav);

  function buka() {
    wadah.classList.add("d-none");
    wadah.innerHTML = "";
    document.querySelectorAll(".halaman").forEach(function (hal) {
      hal.classList.remove("tampil");
    });
    const tujuan = document.getElementById(id);
    if (tujuan) tujuan.classList.add("tampil");
    halamanAktif = id;
    if (progress) progress.classList.remove("jalan");
    if (id === "beranda") {
      document.querySelectorAll(".reveal").forEach(function (r) {
        r.classList.add("muncul");
      });
    }
  }

  if (!pakaiSkeleton || id === halamanAktif) {
    buka();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  document.querySelectorAll(".halaman").forEach(function (hal) {
    hal.classList.remove("tampil");
  });
  wadah.innerHTML = buatSkeletonHalaman(id);
  wadah.classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "instant" });

  if (progress) {
    progress.classList.remove("jalan");
    void progress.offsetWidth;
    progress.classList.add("jalan");
  }
  timerNav = setTimeout(buka, 360);
}

function keBagian(id) {
  const pindah = halamanAktif !== "beranda";
  tampilHalaman("beranda");
  setTimeout(function () {
    const bagian = document.getElementById(id);
    if (bagian) bagian.scrollIntoView({ behavior: "smooth" });
  }, pindah ? 410 : 60);
}

// Tampilan kartu produk
function renderThumbProduk(barang) {
  if (barang.gambar) {
    return '<img src="' + aman(barang.gambar) + '" alt="' + aman(barang.nama) + '">';
  }
  return '<i class="bi ' + ambilIkonKategori(barang.kategori) + ' produk-thumb-icon"></i>';
}

function buatKartuProduk(barang) {
  const idx = cariIndexProduk(barang.kode);
  return `
    <div class="col-sm-6 col-lg-4">
      <div class="produk-card h-100 d-flex flex-column">
        <div class="produk-thumb">
          <span class="produk-kode-badge">${aman(barang.kode)}</span>
          ${renderThumbProduk(barang)}
        </div>
        <div class="p-3 d-flex flex-column flex-grow-1">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="produk-merek">${aman(barang.merek)}</span>
            <span class="small text-muted">${aman(barang.kategori)}</span>
          </div>
          <h3 class="produk-nama">${aman(barang.nama)}</h3>
          <div class="d-flex justify-content-between align-items-center mt-2 mb-3">
            <span class="harga-produk">${rupiah(barang.harga)}</span>
            ${badgeStok(barang.stok)}
          </div>
          <div class="d-flex gap-2 mt-auto">
            <button class="btn btn-outline-dark btn-sm flex-grow-1" onclick="detailProduk(${idx})"><i class="bi bi-eye me-1"></i>Detail</button>
            <button class="btn btn-rv btn-sm flex-grow-1 pembeli" ${barang.stok < 1 ? "disabled" : ""} onclick="beli(${idx})"><i class="bi bi-cart-plus me-1"></i>${barang.stok < 1 ? "Habis" : "Beli"}</button>
          </div>
        </div>
      </div>
    </div>`;
}

// Login dan pengaturan hak akses admin
function tombolLogin() {
  document.getElementById("menuUtama").classList.remove("show");
  if (isAdmin) {
    aturModeAdmin(false);
    tampilHalaman("beranda");
    return tampilkanNotif("Berhasil keluar dari mode admin.");
  }
  bukaModal("Login Admin", `
    <p class="small text-muted mb-3">Masuk untuk mengelola produk dan melihat laporan penjualan.</p>
    <form onsubmit="masukAdmin(event)">
      <div class="mb-2"><label for="username" class="form-label small mb-1">Username</label><input id="username" type="text" class="form-control" placeholder="admin" required></div>
      <div class="mb-3"><label for="password" class="form-label small mb-1">Password</label><input id="password" type="password" class="form-control" placeholder="Masukkan password" required></div>
      <div id="pesanLogin" class="text-danger small mb-2"></div>
      <button class="btn btn-rv w-100" type="submit">Masuk sebagai Admin</button>
    </form>`);
}

function masukAdmin(event) {
  event.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;

  if (user !== "admin" || pass !== "admin123") {
    document.getElementById("pesanLogin").textContent = "Username atau password salah.";
    return;
  }
  aturModeAdmin(true);
  bootstrap.Modal.getInstance(document.getElementById("modalDetail")).hide();
  tampilHalaman("produk");
  tampilkanNotif("Selamat datang, Admin.");
}

function aturModeAdmin(status) {
  isAdmin = status;
  document.body.classList.toggle("mode-admin", status);
  if (status) {
    document.getElementById("tombolAdmin").innerHTML = '<i class="bi bi-box-arrow-right me-1"></i>Logout';
  } else {
    document.getElementById("tombolAdmin").innerHTML = '<i class="bi bi-person-lock me-1"></i>Login Admin';
  }
}

// Pencarian, filter, dan pengurutan katalog
function cocokProduk(b, kata, kat) {
  const gabungan = (b.nama + " " + b.kode + " " + b.merek).toLowerCase();
  const sesuaiKata = gabungan.includes(kata.toLowerCase().trim());
  const sesuaiKat = !kat || b.kategori === kat;
  return sesuaiKata && sesuaiKat;
}

function renderIsiKatalog() {
  const kata = document.getElementById("cari").value;
  const kat = document.getElementById("filter").value;
  const urut = document.getElementById("urut").value;
  const hasil = produk.filter(function (item) {
    return cocokProduk(item, kata, kat);
  });

  if (urut === "harga-asc") {
    hasil.sort(function (a, b) { return a.harga - b.harga; });
  } else if (urut === "harga-desc") {
    hasil.sort(function (a, b) { return b.harga - a.harga; });
  } else if (urut === "nama-asc") {
    hasil.sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  }

  document.getElementById("infoJumlahKatalog").textContent = "Menampilkan " + hasil.length + " produk";
  document.querySelectorAll(".pill-filter").forEach(function (p) {
    p.classList.toggle("active", p.dataset.kat === kat);
  });

  if (hasil.length > 0) {
    document.getElementById("gridKatalog").innerHTML = hasil.map(buatKartuProduk).join("");
  } else {
    document.getElementById("gridKatalog").innerHTML = '<div class="col-12"><div class="panel text-center py-5 text-muted"><i class="bi bi-search fs-2 d-block mb-2"></i>Produk tidak ditemukan.</div></div>';
  }
}

function tampilKatalog(pakaiSkeleton) {
  if (timerSkeleton) clearTimeout(timerSkeleton);
  if (pakaiSkeleton) {
    document.getElementById("gridKatalog").innerHTML = buatSkeletonKartu(3);
    timerSkeleton = setTimeout(renderIsiKatalog, 300);
    return;
  }
  renderIsiKatalog();
}

function pilihKategori(nomor) {
  document.getElementById("cari").value = "";
  if (nomor === -1) {
    document.getElementById("filter").value = "";
  } else {
    document.getElementById("filter").value = daftarKategori[nomor];
  }
  tampilKatalog(false);
  tampilHalaman("katalog");
}

function filterPill(kat) {
  document.getElementById("filter").value = kat;
  tampilKatalog(true);
}

function cariDariBeranda() {
  document.getElementById("cari").value = document.getElementById("cariBeranda").value;
  document.getElementById("filter").value = "";
  tampilKatalog(false);
  tampilHalaman("katalog");
}

function cariBerdasarkanMerek(merek) {
  document.getElementById("cari").value = merek;
  document.getElementById("filter").value = "";
  tampilKatalog(false);
  tampilHalaman("katalog");
  tampilkanNotif("Menampilkan produk merek " + merek);
}

// Modal detail produk dan nota
function bukaModal(judul, isiHtml) {
  document.getElementById("judulModal").textContent = judul;
  document.getElementById("isiModal").innerHTML = isiHtml;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("modalDetail")).show();
}

function detailProduk(i) {
  const b = produk[i];
  let tombol = "";
  if (!isAdmin && b.stok > 0) {
    tombol = '<button class="btn btn-rv w-100 mt-3" onclick="bootstrap.Modal.getInstance(document.getElementById(\'modalDetail\')).hide(); beli(' + i + ');"><i class="bi bi-cart-plus me-1"></i>Pesan sekarang</button>';
  }
  bukaModal(b.nama, `
    <div class="produk-thumb rounded-3 mb-3"><span class="produk-kode-badge">${aman(b.kode)}</span>${renderThumbProduk(b)}</div>
    <div class="d-flex justify-content-between align-items-center mb-2"><span class="harga-produk">${rupiah(b.harga)}</span>${badgeStok(b.stok)}</div>
    <table class="table table-sm mb-0">
      <tr><td class="text-muted">Kode produk</td><td class="fw-semibold">${aman(b.kode)}</td></tr>
      <tr><td class="text-muted">Merek</td><td class="fw-semibold">${aman(b.merek)}</td></tr>
      <tr><td class="text-muted">Kategori</td><td class="fw-semibold">${aman(b.kategori)}</td></tr>
    </table>${tombol}`);
}

// Kelola data produk untuk admin
function tampilTabel() {
  const kata = document.getElementById("cariTabel").value;
  const kat = document.getElementById("filterTabel").value;
  let rows = "";

  for (let i = 0; i < produk.length; i++) {
    const b = produk[i];
    if (!cocokProduk(b, kata, kat)) continue;
    rows += `
      <tr>
        <td class="fw-semibold text-nowrap">${aman(b.kode)}</td>
        <td><div class="fw-semibold">${aman(b.nama)}</div><div class="small text-muted">${aman(b.merek)}</div></td>
        <td>${aman(b.kategori)}</td>
        <td class="fw-semibold text-nowrap">${rupiah(b.harga)}</td>
        <td>${badgeStok(b.stok)}</td>
        <td class="text-end text-nowrap">
          <button class="btn btn-sm btn-outline-dark" onclick="detailProduk(${i})"><i class="bi bi-eye"></i></button>
          <button class="btn btn-sm btn-rv" onclick="editProduk(${i})"><i class="bi bi-pencil-square"></i></button>
          <button class="btn btn-sm btn-outline-danger" onclick="hapusProduk(${i})"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`;
  }

  document.getElementById("tabelProduk").innerHTML = rows || '<tr><td colspan="6" class="text-center text-muted py-4">Tidak ada produk yang cocok.</td></tr>';
}

function simpanProduk(event) {
  event.preventDefault();
  const baru = {
    kode: document.getElementById("kode").value.trim().toUpperCase(),
    nama: document.getElementById("nama").value.trim(),
    merek: document.getElementById("merek").value.trim(),
    kategori: document.getElementById("kategori").value,
    harga: Number(document.getElementById("harga").value),
    stok: Number(document.getElementById("stok").value),
    gambar: document.getElementById("gambar").value.trim()
  };

  const sudahAda = cariIndexProduk(baru.kode);
  let salah = "";
  if (!baru.kode || !baru.nama || !baru.merek || !baru.kategori || document.getElementById("stok").value === "") {
    salah = "Lengkapi semua kolom wajib.";
  } else if (!Number.isInteger(baru.harga) || baru.harga <= 0) {
    salah = "Harga harus bilangan bulat lebih dari 0.";
  } else if (!Number.isInteger(baru.stok) || baru.stok < 0) {
    salah = "Stok harus bilangan bulat minimal 0.";
  } else if (sudahAda > -1 && sudahAda !== indexEdit) {
    salah = "Kode produk sudah dipakai.";
  }

  if (salah) return tampilPesan("pesanProduk", salah, "danger");

  const modeEdit = indexEdit !== -1;
  if (modeEdit) produk[indexEdit] = baru;
  else produk.push(baru);

  keranjang = [];
  simpanData();
  batalEdit();
  segarkan();
  tampilPesan("pesanProduk", modeEdit ? "Perubahan disimpan." : "Produk baru ditambahkan.", "success");
  tampilkanNotif(modeEdit ? "Produk diperbarui." : "Produk ditambahkan.");
}

function editProduk(i) {
  indexEdit = i;
  const kolom = ["kode", "nama", "merek", "kategori", "harga", "stok", "gambar"];
  for (let j = 0; j < kolom.length; j++) {
    document.getElementById(kolom[j]).value = produk[i][kolom[j]];
  }
  document.getElementById("judulForm").textContent = "Edit produk";
  document.getElementById("pesanProduk").innerHTML = "";
  document.getElementById("judulForm").scrollIntoView({ behavior: "smooth", block: "center" });
}

function batalEdit() {
  indexEdit = -1;
  document.querySelector("#produk form").reset();
  document.getElementById("judulForm").textContent = "Tambah produk baru";
  document.getElementById("pesanProduk").innerHTML = "";
}

function hapusProduk(i) {
  if (!confirm('Hapus produk "' + produk[i].nama + '"?')) return;
  produk.splice(i, 1);
  keranjang = [];
  batalEdit();
  simpanData();
  segarkan();
  tampilkanNotif("Produk berhasil dihapus.");
}

// Pengaturan keranjang dan transaksi pembeli
function beli(i) {
  tampilHalaman("transaksi");
  document.getElementById("pilih").value = produk[i].kode;
  document.getElementById("jumlah").value = 1;
}

function tambahKeranjang() {
  const i = cariIndexProduk(document.getElementById("pilih").value);
  const qty = Number(document.getElementById("jumlah").value);
  if (i === -1) return tampilPesan("pesanTransaksi", "Pilih produk terlebih dahulu.", "danger");

  const b = produk[i];
  const ada = keranjang.find(function (item) {
    return item.kode === b.kode;
  });
  const lama = ada ? ada.qty : 0;

  if (!Number.isInteger(qty) || qty < 1) return tampilPesan("pesanTransaksi", "Jumlah minimal 1.", "danger");
  if (lama + qty > b.stok) return tampilPesan("pesanTransaksi", "Sisa stok yang tersedia: " + (b.stok - lama) + ".", "danger");

  if (ada) ada.qty += qty;
  else keranjang.push({ kode: b.kode, nama: b.nama, harga: b.harga, qty: qty });

  document.getElementById("pesanTransaksi").innerHTML = "";
  document.getElementById("jumlah").value = 1;
  tampilKeranjang();
  tampilkanNotif(b.nama + " masuk ke keranjang.");
}

function ubahQtyKeranjang(i, ubah) {
  const item = keranjang[i];
  const b = produk[cariIndexProduk(item.kode)];
  const baru = item.qty + ubah;
  if (baru < 1) keranjang.splice(i, 1);
  else if (b && baru > b.stok) return tampilkanNotif("Maksimal stok " + b.nama + ": " + b.stok + ".", "warning");
  else item.qty = baru;
  tampilKeranjang();
}

function tampilKeranjang() {
  let rows = "";
  let totalQty = 0;
  let totalHarga = 0;

  for (let i = 0; i < keranjang.length; i++) {
    const item = keranjang[i];
    totalQty += item.qty;
    totalHarga += item.harga * item.qty;
    rows += `
      <tr>
        <td class="fw-semibold">${aman(item.nama)}</td>
        <td class="text-center">
          <div class="qty-control">
            <button type="button" onclick="ubahQtyKeranjang(${i}, -1)">-</button>
            <span>${item.qty}</span>
            <button type="button" onclick="ubahQtyKeranjang(${i}, 1)">+</button>
          </div>
        </td>
        <td class="text-nowrap">${rupiah(item.harga)}</td>
        <td class="fw-semibold text-nowrap">${rupiah(item.harga * item.qty)}</td>
        <td class="text-end"><button class="btn btn-sm btn-outline-danger" onclick="keranjang.splice(${i}, 1); tampilKeranjang();"><i class="bi bi-x-lg"></i></button></td>
      </tr>`;
  }

  document.getElementById("tabelKeranjang").innerHTML = rows || '<tr><td colspan="5" class="text-center text-muted py-4">Keranjang masih kosong.</td></tr>';
  document.getElementById("total").textContent = rupiah(totalHarga);
  document.getElementById("badgeKeranjang").textContent = totalQty;
  document.getElementById("badgeKeranjang").classList.toggle("d-none", totalQty === 0);
}

function simpanTransaksi(event) {
  event.preventDefault();
  const nama = document.getElementById("pembeli").value.trim();
  const telepon = document.getElementById("telepon").value.trim();
  const alamat = document.getElementById("alamat").value.trim();

  if (keranjang.length === 0) return tampilPesan("pesanTransaksi", "Keranjang masih kosong.", "danger");
  if (!/^[A-Za-z .,'\u2019-]+$/.test(nama) || nama.replace(/[^A-Za-z]/g, "").length < 3) return tampilPesan("pesanTransaksi", "Nama minimal 3 huruf.", "danger");
  if (!/^[0-9]{10,13}$/.test(telepon)) return tampilPesan("pesanTransaksi", "Nomor HP harus 10 sampai 13 angka.", "danger");
  if (!alamat) return tampilPesan("pesanTransaksi", "Alamat pengiriman wajib diisi.", "danger");

  let totalBayar = 0;
  const salinanItem = [];
  for (let i = 0; i < keranjang.length; i++) {
    const item = keranjang[i];
    const idx = cariIndexProduk(item.kode);
    if (idx > -1) produk[idx].stok -= item.qty;
    totalBayar += item.harga * item.qty;
    salinanItem.push({ kode: item.kode, nama: item.nama, harga: item.harga, qty: item.qty });
  }

  const nota = {
    nomor: "TRX-" + String(transaksi.length + 1).padStart(3, "0"),
    tanggal: new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }),
    nama: nama,
    telepon: telepon,
    alamat: alamat,
    item: salinanItem,
    total: totalBayar
  };

  transaksi.push(nota);
  keranjang = [];
  simpanData();
  event.target.reset();
  segarkan();
  tampilPesan("pesanTransaksi", "Pesanan " + nota.nomor + " berhasil dibuat.", "success");
  tampilkanNotif("Pesanan " + nota.nomor + " diproses.");
  detailTransaksi(transaksi.length - 1);
}

function detailTransaksi(i) {
  const trx = transaksi[i];
  let daftarItem = "";
  for (let j = 0; j < trx.item.length; j++) {
    const b = trx.item[j];
    daftarItem += `
      <div class="d-flex justify-content-between small py-1 border-bottom">
        <span>${aman(b.nama)} <span class="text-muted">(${b.qty} x ${rupiah(b.harga)})</span></span>
        <span class="fw-semibold">${rupiah(b.qty * b.harga)}</span>
      </div>`;
  }

  bukaModal("Nota " + trx.nomor, `
    <div class="nota-ringkas mb-3">
      <div class="small text-muted mb-2">Tanggal: <strong>${trx.tanggal}</strong></div>
      <div class="small mb-1"><strong>Pembeli:</strong> ${aman(trx.nama)}</div>
      <div class="small mb-1"><strong>No HP:</strong> ${aman(trx.telepon)}</div>
      <div class="small mb-3"><strong>Alamat:</strong> ${aman(trx.alamat)}</div>
      <div class="mb-2">${daftarItem}</div>
      <div class="d-flex justify-content-between pt-2"><span class="fw-bold">Total</span><span class="harga-produk">${rupiah(trx.total)}</span></div>
    </div>
    <div class="d-flex justify-content-between align-items-center gap-2">
      <p class="small text-muted mb-0">Terima kasih telah berbelanja di RVpart.</p>
      <button type="button" class="btn btn-sm btn-outline-dark" onclick="window.print()"><i class="bi bi-printer me-1"></i>Cetak Nota</button>
    </div>`);
}

// Laporan penjualan dan reset data awal
function tampilLaporan() {
  let pendapatan = 0;
  let terjual = 0;
  let rows = "";

  for (let i = 0; i < transaksi.length; i++) {
    const trx = transaksi[i];
    let qty = 0;
    for (let j = 0; j < trx.item.length; j++) {
      qty += trx.item[j].qty;
    }
    pendapatan += trx.total;
    terjual += qty;
    rows += `
      <tr>
        <td class="fw-semibold">${trx.nomor}</td>
        <td class="text-nowrap">${trx.tanggal}</td>
        <td>${aman(trx.nama)}</td>
        <td>${qty} item</td>
        <td class="fw-semibold text-nowrap">${rupiah(trx.total)}</td>
        <td class="text-end"><button class="btn btn-sm btn-outline-dark" onclick="detailTransaksi(${i})"><i class="bi bi-receipt me-1"></i>Detail</button></td>
      </tr>`;
  }

  document.getElementById("tabelLaporan").innerHTML = rows || '<tr><td colspan="6" class="text-center text-muted py-4">Belum ada transaksi.</td></tr>';
  document.getElementById("jmlTransaksi").textContent = transaksi.length;
  document.getElementById("pendapatan").textContent = rupiah(pendapatan);
  document.getElementById("terjual").textContent = terjual;
}

function resetData() {
  if (!confirm("Semua perubahan dan transaksi akan direset. Lanjutkan?")) return;
  produk = JSON.parse(JSON.stringify(dataAwal));
  transaksi = [];
  keranjang = [];
  batalEdit();
  simpanData();
  segarkan();
  tampilkanNotif("Data awal berhasil dikembalikan.");
}

// Validasi formulir hubungi kami
function kirimPesan(event) {
  event.preventDefault();
  const nama = document.getElementById("namaKontak").value.trim();
  const email = document.getElementById("emailKontak").value.trim();
  const isi = document.getElementById("isiKontak").value.trim();

  if (!/^[A-Za-z .,'\u2019-]+$/.test(nama) || nama.replace(/[^A-Za-z]/g, "").length < 3) return tampilPesan("pesanKontak", "Nama minimal 3 huruf.", "danger");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return tampilPesan("pesanKontak", "Format email belum valid.", "danger");
  if (isi.length < 10) return tampilPesan("pesanKontak", "Pesan minimal 10 karakter.", "danger");

  event.target.reset();
  tampilPesan("pesanKontak", "Pesan berhasil dikirim. Terima kasih telah menghubungi kami.", "success");
  tampilkanNotif("Pesan berhasil dikirim.");
}

// Perbarui seluruh tampilan ketika data berubah
function segarkan() {
  document.getElementById("statTotalProduk").textContent = produk.length;

  let htmlUnggulan = "";
  let htmlQuick = "";
  const batas = Math.min(3, produk.length);
  for (let i = 0; i < batas; i++) {
    const b = produk[i];
    htmlUnggulan += buatKartuProduk(b);
    htmlQuick += `
      <button type="button" class="hero-quick-item" onclick="detailProduk(${i})">
        <div class="d-flex align-items-center gap-2">
          <img src="${aman(b.gambar)}" alt="${aman(b.nama)}" class="hero-quick-thumb">
          <div class="text-start">
            <div class="fw-semibold small">${aman(b.nama)}</div>
            <div style="font-size: 0.74rem; color: #d4d4d8;">${aman(b.merek)} - ${rupiah(b.harga)}</div>
          </div>
        </div>
        <i class="bi bi-chevron-right small text-white-50"></i>
      </button>`;
  }
  document.getElementById("unggulan").innerHTML = htmlUnggulan;
  document.getElementById("heroQuickList").innerHTML = htmlQuick;

  let opsiPilih = '<option value="">Pilih sparepart...</option>';
  for (let i = 0; i < produk.length; i++) {
    const b = produk[i];
    if (b.stok > 0) {
      opsiPilih += '<option value="' + aman(b.kode) + '">' + aman(b.nama) + ' - ' + rupiah(b.harga) + ' (stok ' + b.stok + ')</option>';
    }
  }
  document.getElementById("pilih").innerHTML = opsiPilih;

  tampilKatalog();
  tampilTabel();
  tampilKeranjang();
  tampilLaporan();
}

// Jalankan pertama kali saat halaman selesai dimuat
function inisialisasi() {
  document.getElementById("skeletonScreen").innerHTML = `
    <div class="skeleton-navbar">
      <div class="container d-flex justify-content-between align-items-center py-3 placeholder-glow">
        <span class="placeholder rounded-2" style="width: 120px; height: 32px;"></span>
        <span class="placeholder rounded-2 d-none d-md-block" style="width: 260px; height: 28px;"></span>
      </div>
    </div>${buatSkeletonHalaman("beranda")}`;

  let opsiKat = "";
  let htmlKat = "";
  let htmlPill = '<button type="button" class="pill-filter active" data-kat="" onclick="filterPill(\'\')">Semua</button>';
  for (let i = 0; i < daftarKategori.length; i++) {
    const kat = daftarKategori[i];
    opsiKat += '<option value="' + kat + '">' + kat + '</option>';
    htmlKat += '<div class="col-6 col-md-4 col-lg-2"><button class="kategori-card" type="button" onclick="pilihKategori(' + i + ')"><div class="kategori-icon"><i class="bi ' + ikonKategori[i] + '"></i></div><span>' + kat + '</span></button></div>';
    htmlPill += '<button type="button" class="pill-filter" data-kat="' + kat + '" onclick="filterPill(\'' + kat + '\')">' + kat + '</button>';
  }
  document.getElementById("filter").innerHTML = '<option value="">Semua kategori</option>' + opsiKat;
  document.getElementById("filterTabel").innerHTML = '<option value="">Semua kategori</option>' + opsiKat;
  document.getElementById("kategori").innerHTML = '<option value="">Pilih kategori</option>' + opsiKat;
  document.getElementById("daftarKategori").innerHTML = htmlKat;
  document.getElementById("pillKategori").innerHTML = htmlPill;

  let htmlFitur = "";
  for (let i = 0; i < daftarFitur.length; i++) {
    const f = daftarFitur[i];
    htmlFitur += '<div class="col-md-6 col-lg-3"><div class="fitur-box h-100"><div class="fitur-icon"><i class="bi ' + f.ikon + '"></i></div><h3>' + f.judul + '</h3><p>' + f.isi + '</p></div></div>';
  }
  document.getElementById("daftarFitur").innerHTML = htmlFitur;

  let htmlPromo = "";
  for (let i = 0; i < daftarPromo.length; i++) {
    const p = daftarPromo[i];
    htmlPromo += '<div class="col-md-4"><div class="promo-card"><span class="promo-tag">' + p.tag + '</span><h3>' + p.judul + '</h3><p>' + p.isi + '</p><button class="btn btn-rv btn-sm" onclick="pilihKategori(' + p.kategori + ')">Lihat produk <i class="bi bi-arrow-right ms-1"></i></button></div></div>';
  }
  document.getElementById("daftarPromo").innerHTML = htmlPromo;

  let htmlTesti = "";
  for (let i = 0; i < daftarTestimoni.length; i++) {
    const t = daftarTestimoni[i];
    htmlTesti += '<div class="col-md-4"><div class="kutip-card"><div><div class="bintang">' + '<i class="bi bi-star-fill"></i>'.repeat(5) + '</div><p class="mb-3">' + t.isi + '</p></div><div class="d-flex align-items-center gap-2 pt-2 border-top"><span class="avatar-huruf">' + t.nama.charAt(0) + '</span><div><div class="fw-bold small">' + t.nama + '</div><div class="text-muted" style="font-size: 0.78rem;">' + t.peran + '</div></div></div></div></div>';
  }
  document.getElementById("daftarTestimoni").innerHTML = htmlTesti;

  let logoMitra = "";
  for (let i = 0; i < daftarMitra.length; i++) {
    const m = daftarMitra[i];
    logoMitra += '<button type="button" class="mitra-pill" onclick="cariBerdasarkanMerek(\'' + aman(m.nama) + '\')" title="Lihat produk ' + aman(m.nama) + '"><img src="' + aman(m.logo) + '" alt="' + aman(m.nama) + '" class="mitra-logo-img"></button>';
  }
  document.getElementById("daftarMitra").innerHTML = logoMitra + logoMitra;

  window.addEventListener("scroll", function () {
    document.getElementById("navbarUtama").classList.toggle("scrolled", window.scrollY > 20);
    document.getElementById("btnKeAtas").classList.toggle("tampil", window.scrollY > 320);
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("muncul");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (r) {
      observer.observe(r);
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (r) {
      r.classList.add("muncul");
    });
  }

  segarkan();
  setTimeout(function () {
    document.getElementById("skeletonScreen").classList.add("selesai");
    setTimeout(function () {
      const layar = document.getElementById("skeletonScreen");
      if (layar) layar.remove();
    }, 450);
  }, 650);
}

inisialisasi();