// ================= BASE =================
// Gunakan URL lengkap dengan HTTPS agar sinkron
const BASE = "https://sayurkusna.infinityfreeapp.com/backend/";
// ================= HELPER =================
function getAngka(val) {
  return parseInt((val || "").replace(/[^\d]/g, "")) || 0;
}
function rupiah(n) {
  return parseInt(n || 0).toLocaleString("id-ID");
}

// ================= NAVIGASI =================
function showPage(id) {
  const slider = document.getElementById("mainSlider");
  const navbar = document.getElementById("navbar");
  const allSlides = document.querySelectorAll(".slide-page");

  const menuIndex = {
    beranda: 0,
    riwayat: 1,
    profil: 2,
  };

  // 1. JIKA MENU NAVIGASI (ANIMASI GESER/SLIDE)
  if (id in menuIndex) {
    const offset = menuIndex[id] * (100 / 3);
    slider.style.transform = `translateX(-${offset}%)`;

    allSlides.forEach((s) => s.classList.remove("active-slide"));
    const targetSlide = document.getElementById(id);
    if (targetSlide) targetSlide.classList.add("active-slide");

    // Sembunyikan halaman aksi yang sedang terbuka
    document
      .querySelectorAll(".page")
      .forEach((p) => p.classList.remove("active"));
    if (navbar) navbar.style.display = "flex";
  }

  // 2. JIKA MENU AKSI (ANIMASI ZOOM/POP-UP)
  else {
    const target = document.getElementById(id);
    if (target) {
      target.classList.add("active");
      // Sembunyikan navbar agar fokus ke input
      if (navbar) navbar.style.display = "none";

      // Load data otomatis
      if (id === "pesanan") renderPesanan();
      if (id === "hutang") renderHutang();
    }
  }

  // Update Icon Aktif di Navbar
  document
    .querySelectorAll(".nav-item")
    .forEach((btn) => btn.classList.remove("active"));
  const activeBtn = document.querySelector(`.nav-item[data-page="${id}"]`);
  if (activeBtn) activeBtn.classList.add("active");

  localStorage.setItem("lastPage", id);
}
function togglePassword() {
  const p = document.getElementById("password");
  p.type = p.type === "password" ? "text" : "password";
}
// ================= INPUT RUPIAH =================
function attachBankInput(id) {
  const el = document.getElementById(id);
  if (!el) return;

  el.addEventListener("input", function () {
    let angka = this.value.replace(/[^\d]/g, "");
    this.value = angka.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  });
}
["modal", "uangMasuk", "sisaBarang"].forEach(attachBankInput);

// ================= REKAP =================
function hitungDagang() {
  let modal = getAngka(document.getElementById("modal").value);
  let uang = getAngka(document.getElementById("uangMasuk").value);
  let barang = getAngka(document.getElementById("sisaBarang").value);

  let untung = uang + barang - modal;

  renderHasilDagang(modal, uang, barang, untung);

  fetch(BASE + "rekap/insert.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ untung }),
  }).then(() => {
    loadRekap();
    updateBeranda();
  });
}
// Fungsi untuk membersihkan form input dan hasil hitungan
function resetDagang() {
  // Kosongkan semua field input
  document.getElementById("modal").value = "";
  document.getElementById("uangMasuk").value = "";
  document.getElementById("sisaBarang").value = "";

  // Kosongkan area tampilan hasil
  document.getElementById("hasilDagang").innerHTML = "";

  tampilNotif("Data input telah dibersihkan");
}

function renderHasilDagang(modal, uang, barang, untung) {
  document.getElementById("hasilDagang").innerHTML = `
    <div class="card">
      <p>Modal <span>Rp ${rupiah(modal)}</span></p>
      <p>Uang Masuk <span>Rp ${rupiah(uang)}</span></p>
      <p>Sisa Barang <span>Rp ${rupiah(barang)}</span></p>
      <hr>
      <p style="font-weight:bold">
        Untung 
        <span style="color:${untung >= 0 ? "#27ae60" : "#e74c3c"}">
          Rp ${rupiah(untung)}
        </span>
      </p>
    </div>
  `;
}

async function renderRiwayatBaru() {
  const container = document.getElementById("timelineContainer");
  if (!container) return;

  try {
    const res = await fetch(BASE + "rekap/summary.php?t=" + Date.now());
    const data = await res.json();

    // Update Header Rekap
    document.getElementById("totalPesanan").innerText =
      "Rp " + rupiah(data.hari || 0);
    document.getElementById("totalHutang").innerText =
      "Rp " + rupiah(data.total_hutang || 0);
    // Di dalam fungsi renderRiwayatBaru()
    const labaRugiElement = document.getElementById("labaRugi");
    if (labaRugiElement) {
      labaRugiElement.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
            <span>Rp ${rupiah(data.laba_rugi || 0)}</span>
            <button onclick="editUntungLangsung(${data.hari || 0})" style="background: rgba(255,255,255,0.2); border: none; color: white; padding: 5px 10px; border-radius: 8px; font-size: 0.7rem; display: flex; align-items: center; gap: 5px;">
                <span class="material-icons" style="font-size: 14px;">edit</span> Edit
            </button>
        </div>
    `;
    }

    container.innerHTML = "";

    // Gabungkan data
    let gabungan = [];
    if (data.detail_pesanan) {
      data.detail_pesanan.forEach((p) =>
        gabungan.push({ ...p, tipe: "pesanan" }),
      );
    }
    if (data.detail_hutang) {
      data.detail_hutang.forEach((h) =>
        gabungan.push({ ...h, tipe: "hutang" }),
      );
    }

    gabungan.sort((a, b) => b.id - a.id);

    if (gabungan.length === 0) {
      container.innerHTML = `
                <div style="text-align:center; padding:40px; color:#ccc;">
                    <span class="material-icons" style="font-size: 48px;">inventory_2</span>
                    <p>Tidak ada aktivitas hari ini</p>
                </div>`;
      return;
    }

    gabungan.forEach((item) => {
      const isHutang = item.tipe === "hutang";
      const icon = isHutang ? "payments" : "shopping_basket";
      const iconClass = isHutang ? "icon-hutang" : "icon-pesanan";
      // Hutang menggunakan field 'total' dari query summary kita sebelumnya
      const nominalValue = isHutang ? item.total : item.jumlah_harga || 0;
      const nominal = isHutang
        ? `- Rp ${rupiah(nominalValue)}`
        : `+ Rp ${rupiah(nominalValue)}`;
      const color = isHutang ? "#e74c3c" : "#27ae60";

      container.innerHTML += `
                <div class="timeline-item">
                    <div class="timeline-icon ${iconClass}">
                        <span class="material-icons" style="font-size: 20px;">${icon}</span>
                    </div>
                    <div class="timeline-info">
                        <h4 style="margin:0; font-size:0.9rem;">${item.nama}</h4>
                        <p style="margin:2px 0 0; font-size:0.75rem; color:#888;">${isHutang ? "Catatan Hutang Baru" : item.barang}</p>
                    </div>
                    <div class="timeline-value" style="color: ${color}; font-weight:700;">
                        ${nominal}
                    </div>
                </div>
            `;
    });
  } catch (err) {
    console.error("Gagal memuat riwayat", err);
  }
}

// Panggil fungsi ini di dalam showPage('riwayat')

function loadRekap() {
  fetch(BASE + "rekap/summary.php")
    .then((res) => res.json())
    .then((data) => {
      const el = document.getElementById("rekap");
      if (!el) return;

      el.innerHTML = `
        <div class="card">
          <p>Harian <span>Rp ${rupiah(data.hari)}</span></p>
          <p>Mingguan <span>Rp ${rupiah(data.minggu)}</span></p>
          <p>Bulanan <span>Rp ${rupiah(data.bulan)}</span></p>
        </div>
      `;
    });
}

async function kirimRekapPribadi() {
  try {
    // 1. Ambil data pesanan dan hutang
    const resPesanan = await fetch(BASE + "pesanan/get.php?t=" + Date.now());
    const resHutang = await fetch(BASE + "hutang/get.php?t=" + Date.now());
    const resSummary = await fetch(BASE + "rekap/summary.php?t=" + Date.now());

    const pesanan = await resPesanan.json();
    const hutang = await resHutang.json();
    const summary = await resSummary.json();

    // 2. Susun Format Teks
    let tanggal = new Date().toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    let pesan = `*LAPORAN HARIAN SAYUR KUSNA*\n`;
    pesan += `_${tanggal}_\n\n`;

    pesan += `*💰 RINGKASAN KEUANGAN*\n`;
    pesan += `• Untung Bersih: Rp ${rupiah(summary.hari || 0)}\n`;
    pesan += `• Total Piutang: Rp ${rupiah(summary.total_hutang || 0)}\n`;
    pesan += `• Estimasi Kas: Rp ${rupiah(summary.laba_rugi || 0)}\n\n`;

    pesan += `*📦 DAFTAR PESANAN AKTIF*\n`;
    if (pesanan.length === 0) {
      pesan += `- Tidak ada pesanan -\n`;
    } else {
      pesan.length;
      pesanan.forEach((p, i) => {
        pesan += `${i + 1}. *${p.nama}*: ${p.barang} (${p.jumlah} pcs)\n`;
      });
    }
    pesan += `\n`;

    pesan += `*💳 DAFTAR HUTANG (PIUTANG)*\n`;
    if (hutang.length === 0) {
      pesan += `- Tidak ada hutang -\n`;
    } else {
      hutang.forEach((h, i) => {
        pesan += `${i + 1}. *${h.nama}*: Rp ${rupiah(h.jumlah)}\n`;
      });
    }

    pesan += `\n_Generated by Sayur Kusna App_`;

    // 3. Kirim ke WA Pribadi Sakti
    const noWA = "6288983013102"; // Format internasional tanpa simbol +
    const url = `https://wa.me/${noWA}?text=${encodeURIComponent(pesan)}`;

    window.open(url, "_blank");
  } catch (err) {
    console.error("Gagal mengirim rekap:", err);
    tampilNotif("Gagal mengambil data untuk laporan");
  }
}

function updateBeranda() {
  fetch(BASE + "rekap/summary.php")
    .then((res) => res.json())
    .then((data) => {
      // 🔥 BERANDA
      document.getElementById("homeKeuntungan").innerText =
        "Rp " + rupiah(data.hari);

      // 🔥 TAMBAHKAN INI
      const h = document.getElementById("rekapHari");
      const m = document.getElementById("rekapMinggu");
      const b = document.getElementById("rekapBulan");

      if (h) h.innerText = "Rp " + rupiah(data.hari);
      if (m) m.innerText = "Rp " + rupiah(data.minggu);
      if (b) b.innerText = "Rp " + rupiah(data.bulan);
    });
}

async function muatDataBeranda() {
  try {
    const res = await fetch(BASE + "rekap/summary.php?t=" + Date.now());
    const data = await res.json();

    // Keuntungan Utama (Hari ini)
    document.getElementById("homeKeuntungan").innerText =
      "Rp " + rupiah(data.hari || 0);

    // Hutang Aktif
    document.getElementById("homeHutang").innerText =
      "Rp " + rupiah(data.total_hutang || 0);

    // Statistik Cepat (Hari, Minggu, Bulan)
    document.getElementById("rekapHari").innerText =
      "Rp " + rupiah(data.hari || 0);
    document.getElementById("rekapMinggu").innerText =
      "Rp " + rupiah(data.minggu || 0);
    document.getElementById("rekapBulan").innerText =
      "Rp " + rupiah(data.bulan || 0);
  } catch (err) {
    console.error("Gagal muat dashboard:", err);
  }
}
// ================= PESANAN =================
let loadingPesanan = false;

async function tambahPesanan() {
  if (loadingPesanan) return;
  loadingPesanan = true;

  let nama = document.getElementById("namaPelanggan").value;
  let barang = document.getElementById("barangPesanan").value;
  let jumlah = document.getElementById("jumlahPesanan").value;

  if (!nama || !barang || !jumlah) {
    loadingPesanan = false;
    return;
  }

  const res = await fetch(BASE + "pesanan/insert.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ nama, barang, jumlah }),
  });

  const data = await res.json(); // ✅ bukan text lagi

  if (data.status === "sukses") {
    setTimeout(() => {
      renderPesanan();
    }, 200);

    document.getElementById("namaPelanggan").value = "";
    document.getElementById("barangPesanan").value = "";
    document.getElementById("jumlahPesanan").value = "";

    tampilNotif("Pesanan berhasil ditambahkan");
  }
}
// ================= RENDER PESANAN =================
async function renderPesanan() {
  let list = document.getElementById("listPesanan");
  if (!list) return;

  try {
    const res = await fetch(BASE + "pesanan/get.php?nocache=" + Date.now(), {
      cache: "no-store",
    });

    const text = await res.text();
    console.log("RAW:", text); // debug

    const data = JSON.parse(text);

    list.innerHTML = "";

    data.forEach((p) => {
      let li = document.createElement("li");

      li.innerHTML = `
        <div class="info">
          <strong>${p.nama}</strong>
          <small>${p.barang} (${p.jumlah})</small>
        </div>

        <div class="aksi">
          <button class="btn-selesai" onclick="selesaiPesanan(this)">✔</button>
          <button class="btn-hapus" onclick="hapusPesanan(${p.id})">🗑</button>
        </div>
      `;

      list.appendChild(li);
    });
  } catch (err) {
    console.error("ERROR render:", err);
  }
}
// ================= SELESAI =================
function selesaiPesanan(btn) {
  let item = btn.closest("li");
  item.style.textDecoration = "line-through";
  item.style.opacity = "0.6";
}

// ================= HAPUS =================
async function hapusPesanan(id) {
  const res = await fetch(BASE + "pesanan/delete.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ id }),
  });

  const text = await res.text();

  if (text.trim() === "sukses") {
    renderPesanan();
    tampilNotif("Pesanan dihapus");
  }
}

// ================= KIRIM WA =================
function kirimWA() {
  const list = document.querySelectorAll("#listPesanan li");

  // 🔥 kalau kosong
  if (list.length === 0) {
    tampilNotif("Belum ada pesanan ");
    return;
  }

  let pesan = "📦 *Pesanan Sayur Kusna* \n\n";

  list.forEach((item, i) => {
    pesan += `${i + 1}. ${item.innerText}\n`;
  });

  pesan += "\nTerima kasih 🙏";

  let nomor = "6288983013102"; // ganti nomor kamu
  let url = `https://wa.me/${nomor}?text=${encodeURIComponent(pesan)}`;

  window.open(url, "_blank");
}

// ================= HUTANG =================
async function tambahHutang() {
  let nama = document.getElementById("namaHutang").value;
  let jumlahStr = document.getElementById("jumlahHutang").value;
  let jumlah = getAngka(jumlahStr);

  if (!nama || jumlah === 0) {
    tampilNotif("Nama dan jumlah harus diisi!");
    return;
  }

  try {
    // Tambahkan nocache agar server tidak memberi data lama
    const res = await fetch(BASE + "hutang/insert.php?v=" + Date.now(), {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ nama, jumlah }),
    });

    const result = await res.json();

    if (result.status === "sukses") {
      // Kosongkan input
      document.getElementById("namaHutang").value = "";
      document.getElementById("jumlahHutang").value = "";

      tampilNotif("Hutang berhasil dicatat!");

      // Jeda 300ms agar database selesai memproses sebelum kita ambil datanya lagi
      setTimeout(() => {
        renderHutang();
      }, 300);
    }
  } catch (err) {
    console.error("Gagal tambah hutang:", err);
    tampilNotif("Gagal menyimpan ke server");
  }
}
// Munculkan tombol lunas hanya jika ada yang diceklis
function toggleTombolMassal() {
  const adaYangDiceklis =
    document.querySelectorAll(".cek-hutang:checked").length > 0;
  document.getElementById("btnBayarMassal").style.display = adaYangDiceklis
    ? "block"
    : "none";
}

async function bayarMassal() {
  const checkboxes = document.querySelectorAll(".cek-hutang:checked");
  const ids = Array.from(checkboxes).map((cb) => cb.value);

  if (!confirm(`Lunaskan ${ids.length} hutang terpilih?`)) return;

  for (let id of ids) {
    // Arahkan ke hutang/delete.php
    await fetch(BASE + "hutang/delete.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ id }),
    });
  }

  tampilNotif("Semua hutang terpilih telah lunas!");
  renderHutang();
}
// Tambahkan "jumlahHutang" ke daftar auto-format rupiah
["modal", "uangMasuk", "sisaBarang", "jumlahHutang"].forEach(attachBankInput);

async function renderHutang() {
  let container = document.getElementById("listHutangContainer");
  if (!container) return;

  // Gunakan timestamp (?t=...) agar browser selalu mengambil data terbaru dari database
  const res = await fetch(BASE + "hutang/get.php?t=" + Date.now());
  const data = await res.json();

  container.innerHTML = `
    <div style="margin-bottom: 15px; display: flex; justify-content: space-between; align-items: center;">
      <button class="btn-lunas" id="btnBayarMassal" style="display:none; width: auto; padding: 10px 20px;" onclick="bayarMassal()">
        ✔ Lunaskan yang Dipilih
      </button>
    </div>
  `;

  if (data.length === 0) {
    container.innerHTML +=
      "<p style='text-align:center; color:#999;'>Tidak ada hutang aktif</p>";
    return;
  }

  data.forEach((h) => {
    container.innerHTML += `
      <div class="hutang-card">
        <div class="hutang-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <input type="checkbox" class="cek-hutang" value="${h.id}" onchange="toggleTombolMassal()" style="width:22px; height:22px;">
            <span class="pelanggan-name">${h.nama}</span>
          </div>
          <small style="color:#999">${h.tanggal}</small>
        </div>
        <div class="nominal-utama">Rp ${rupiah(h.jumlah)}</div>
        <div class="hutang-actions">
          <button class="btn-bayar-sebagian" onclick="bayarSebagian(${h.id}, '${h.nama}', ${h.jumlah})">💰 Bayar</button>
          <button class="btn-lunas" onclick="hapusHutang(${h.id})">✔ Lunas</button>
        </div>
      </div>
    `;
  });
}
async function hapusHutang(id) {
  if (!confirm("Tandai hutang ini sebagai LUNAS?")) return;

  // Ganti alamatnya ke hutang/delete.php
  const res = await fetch(BASE + "hutang/delete.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ id }),
  });

  const data = await res.json();

  if (data.status === "sukses") {
    renderHutang(); // Langsung segarkan tampilan
    tampilNotif("Hutang telah dilunaskan!");
  } else {
    tampilNotif("Gagal menghapus data di server.");
  }
}

// 2. Fungsi Membuka Modal Bayar Sebagian
let idHutangAktif = null;
let sisaHutangAktif = 0;

function bayarSebagian(id, nama, sisa) {
  idHutangAktif = id;
  sisaHutangAktif = sisa;

  document.getElementById("labelBayar").innerText =
    `Sisa Hutang ${nama}: Rp ${rupiah(sisa)}`;
  document.getElementById("inputBayar").value = "";
  document.getElementById("modalBayar").style.display = "flex";

  // Set fungsi klik pada tombol konfirmasi
  document.getElementById("btnKonfirmasiBayar").onclick = eksekusiBayarSebagian;
}

function tutupModalBayar() {
  document.getElementById("modalBayar").style.display = "none";
}

// 3. Eksekusi Update ke Backend
async function eksekusiBayarSebagian() {
  const jumlahBayar = getAngka(document.getElementById("inputBayar").value);

  if (jumlahBayar <= 0) {
    alert("Masukkan jumlah uang yang benar!");
    return;
  }

  if (jumlahBayar >= sisaHutangAktif) {
    tutupModalBayar();
    hapusHutang(idHutangAktif);
    return;
  }

  // Kirim update ke backend (Pastikan kamu sudah buat file update.php di backend/hutang/)
  try {
    const res = await fetch(BASE + "hutang/update.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ id: idHutangAktif, bayar: jumlahBayar }),
    });

    tutupModalBayar();
    renderHutang();
    tampilNotif("Pembayaran berhasil dicatat");
  } catch (err) {
    alert("Gagal terhubung ke server");
  }
}
// ================= LOGIN =================
async function login() {
  const userEl = document.getElementById("username");
  const passEl = document.getElementById("password");

  let username = userEl.value.trim();
  let password = passEl.value.trim();

  if (!username || !password) {
    tampilNotif("Harap isi semua kolom");
    return;
  }

  try {
    const res = await fetch(BASE + "auth/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ username, password }),
      credentials: "include", // Sangat penting agar session tersimpan di browser/HP
    });

    const text = await res.text(); // Ambil jawaban mentah dulu
    console.log("Respon Server:", text);

    // Coba ubah teks jawaban ke format JSON
    const data = JSON.parse(text.trim());

    if (data.status === "sukses") {
      tampilNotif("Login Berhasil!");
      // Jeda sebentar agar notif terlihat sebelum aplikasi terbuka
      setTimeout(() => {
        bukaApp();
        showPage("beranda");
      }, 500);
    } else {
      tampilNotif(data.message || "Login Gagal");
    }
  } catch (err) {
    console.error("Login Error:", err);
    tampilNotif("Gagal terhubung ke server. Coba lagi.");
  }
}
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") login();
});
function cekLoginAwal() {
  fetch(BASE + "auth/cek.php", {
    credentials: "include",
  })
    .then((res) => res.text())
    .then((res) => {
      console.log("Status Login:", res);
      if (res.trim() === "login") {
        bukaApp();
        showPage("beranda");
      } else {
        // Jika belum login, pastikan halaman login tampil bersih
        document.getElementById("loginPage").style.display = "flex";
        document.getElementById("navbar").style.display = "none";
      }
    })
    .catch((err) => console.error("Error Cek Login:", err));
}
function logout() {
  fetch(BASE + "auth/logout.php")
    .then(() => {
      // reset UI TANPA reload
      document.getElementById("loginPage").style.display = "flex";
      document.getElementById("navbar").style.display = "none";

      document.querySelectorAll(".page").forEach((p) => {
        p.classList.remove("active");
      });

      document.body.style.overflow = "hidden";

      tampilNotif("Logout berhasil");
    })

    .catch((err) => console.error(err));
  // Tambahkan konfirmasi profesional menggunakan dialog bawaan
  if (confirm("Apakah Anda yakin ingin keluar dari sistem?")) {
    fetch(BASE + "auth/logout.php").then(() => {
      localStorage.clear();
      window.location.reload();
    });
  }
}
// 1. Fungsi Ganti Nama
function editUsername() {
  const currentName = localStorage.getItem("userName") || "Sakti Pratama";
  const newName = prompt("Masukkan Username Baru:", currentName);

  if (newName && newName.trim() !== "") {
    // Simpan ke LocalStorage
    localStorage.setItem("userName", newName);

    // Update di semua tempat secara sinkron
    applyUsername(newName);
  }
}

// 2. Fungsi Update UI Nama
function applyUsername(name) {
  // Update di halaman Profil
  const profilName = document.getElementById("user-name");
  if (profilName) profilName.innerText = name;

  // Update di halaman Beranda
  const berandaName = document.getElementById("display-username");
  if (berandaName) berandaName.innerText = name;
}

// 3. Fungsi Ganti Foto (Preview & Simpan Base64)
function previewImage(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const imageData = e.target.result;

      // Simpan ke LocalStorage agar tidak hilang saat refresh
      localStorage.setItem("userPhoto", imageData);

      // Terapkan foto
      applyProfilePhoto(imageData);
    };
    reader.readAsDataURL(input.files[0]);
  }
}

function applyProfilePhoto(source) {
  const preview = document.getElementById("profile-img-preview");
  const icon = document.getElementById("default-avatar-icon");

  if (source && preview) {
    preview.src = source;
    preview.style.display = "block";
    if (icon) icon.style.display = "none";
  }
}

// 4. Panggil saat aplikasi pertama kali dimuat
document.addEventListener("DOMContentLoaded", () => {
  const savedName = localStorage.getItem("userName") || "Sakti Pratama";
  const savedPhoto = localStorage.getItem("userPhoto");

  applyUsername(savedName);
  if (savedPhoto) applyProfilePhoto(savedPhoto);
});
function updateProfileUI() {
  const userName = localStorage.getItem("userName") || "Sakti Pratama";
  const nameElement = document.getElementById("user-name");
  if (nameElement) nameElement.innerText = userName;
}
// PERBAIKAN FUNGSI BUKA APP
function bukaApp() {
  document.getElementById("loginPage").style.display = "none";

  const navbar = document.getElementById("navbar");
  if (navbar) navbar.style.display = "flex";

  document.body.style.overflow = "auto";

  const lastPage = localStorage.getItem("lastPage") || "beranda";
  showPage(lastPage);
}
// ================= RIWAYAT =================
function muatRiwayatDatabase() {
  fetch(BASE + "rekap/summary.php")
    .then((res) => res.json())
    .then((data) => {
      document.getElementById("totalPesanan").innerText = "Data dari server";
      document.getElementById("totalHutang").innerText = "-";
      document.getElementById("labaRugi").innerText = "Rp " + rupiah(data.hari);
    });
}
function tampilNotif(pesan) {
  document.getElementById("notifText").innerText = pesan;
  document.getElementById("modalNotif").style.display = "flex";
}

function tutupNotif() {
  document.getElementById("modalNotif").style.display = "none";
}
// ================= INIT =================
window.onload = function () {
  // Sembunyikan Splash Screen setelah 1 detik saja
  setTimeout(() => {
    const splash = document.getElementById("splash-screen");
    if (splash) {
      splash.style.opacity = "0";
      setTimeout(() => {
        splash.style.display = "none";
      }, 500); // Waktu transisi menghilang tetap 0.5 detik agar halus
    }
  }, 1000); // Ubah dari 2000 ke 1000

  cekLoginAwal();
  loadRekap();
  renderPesanan();
  renderHutang();
  updateBeranda();
};

// Memaksa layar kembali ke posisi 0,0 setelah keyboard iPhone tertutup
document.querySelectorAll("input").forEach((input) => {
  input.addEventListener("blur", () => {
    window.scrollTo(0, 0);
  });
});

// Tambahkan di script.js
let touchstartY = 0;
let touchendY = 0;

document.addEventListener(
  "touchstart",
  (e) => {
    touchstartY = e.changedTouches[0].screenY;
  },
  false,
);

document.addEventListener(
  "touchend",
  (e) => {
    touchendY = e.changedTouches[0].screenY;
    if (touchendY - touchstartY > 150 && window.scrollY === 0) {
      location.reload(); // Paksa refresh halaman
    }
  },
  false,
);
