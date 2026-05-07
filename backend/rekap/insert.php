<?php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";

$untung = $_POST['untung'];
$tanggal = date('Y-m-d');

// Langkah 1: Cek apakah hari ini sudah ada input rekap
$cek = mysqli_query($conn, "SELECT id FROM rekap WHERE tanggal = '$tanggal'");

if (mysqli_num_rows($cek) > 0) {
    // Langkah 2: Jika sudah ada, TIMPA data lama dengan yang baru (Update)
    $query = mysqli_query($conn, "UPDATE rekap SET untung = '$untung' WHERE tanggal = '$tanggal'");
} else {
    // Langkah 3: Jika benar-benar baru, masukan data (Insert)
    $query = mysqli_query($conn, "INSERT INTO rekap (untung, tanggal) VALUES ('$untung', '$tanggal')");
}

if($query) {
    echo json_encode(["status" => "sukses"]);
} else {
    echo json_encode(["status" => "gagal", "pesan" => mysqli_error($conn)]);
}
?>