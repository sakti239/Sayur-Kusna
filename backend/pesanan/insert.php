<?php
include_once 'config_cors.php';
include __DIR__ . "/../db.php";
include "../helper.php";

$nama = input("nama");
$barang = input("barang");
$jumlah = input("jumlah");

mysqli_query($conn,"
INSERT INTO pesanan(nama,barang,jumlah)
VALUES('$nama','$barang','$jumlah')
");

response(["status"=>"sukses"]);