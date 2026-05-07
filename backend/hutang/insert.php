<?php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";
include "../helper.php";

$nama = input("nama");
$jumlah = input("jumlah");

// Jika nama sudah ada, tambahkan jumlahnya ke yang lama
$query = "INSERT INTO hutang (nama, jumlah, status, tanggal) 
          VALUES ('$nama', '$jumlah', 'aktif', NOW()) 
          ON DUPLICATE KEY UPDATE jumlah = jumlah + VALUES(jumlah), tanggal = NOW()";

mysqli_query($conn, $query);
response(["status" => "sukses"]);