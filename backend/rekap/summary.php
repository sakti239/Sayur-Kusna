<?php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";

// 1. Ambil Total Untung (Hari, Minggu, Bulan) seperti sebelumnya
$hari = mysqli_fetch_assoc(mysqli_query($conn, "SELECT SUM(untung) as total FROM rekap WHERE tanggal = CURDATE()"))['total'] ?? 0;
$minggu = mysqli_fetch_assoc(mysqli_query($conn, "SELECT SUM(untung) as total FROM rekap WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)"))['total'] ?? 0;
$bulan = mysqli_fetch_assoc(mysqli_query($conn, "SELECT SUM(untung) as total FROM rekap WHERE tanggal >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)"))['total'] ?? 0;

// 2. Ambil Total Hutang Aktif hari ini
$total_hutang = mysqli_fetch_assoc(mysqli_query($conn, "SELECT SUM(jumlah) as total FROM hutang"))['total'] ?? 0;

// 3. Ambil Detail Pesanan Hari Ini untuk Timeline
$q_pesanan = mysqli_query($conn, "SELECT id, nama, barang, jumlah, 'pesanan' as tipe, tanggal FROM pesanan WHERE DATE(tanggal) = CURDATE() ORDER BY id DESC");
$detail_pesanan = mysqli_fetch_all($q_pesanan, MYSQLI_ASSOC);

// 4. Ambil Detail Hutang Hari Ini untuk Timeline
$q_hutang = mysqli_query($conn, "SELECT id, nama, jumlah as total, 'hutang' as tipe, tanggal FROM hutang WHERE DATE(tanggal) = CURDATE() ORDER BY id DESC");
$detail_hutang = mysqli_fetch_all($q_hutang, MYSQLI_ASSOC);

echo json_encode([
    "hari" => (int)$hari,
    "minggu" => (int)$minggu,
    "bulan" => (int)$bulan,
    "total_hutang" => (int)$total_hutang,
    "laba_rugi" => (int)($hari - $total_hutang),
    "detail_pesanan" => $detail_pesanan,
    "detail_hutang" => $detail_hutang
]);
?>