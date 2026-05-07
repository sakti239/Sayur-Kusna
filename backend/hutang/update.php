<?php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";
include "../helper.php";

$id = input("id");
$bayar = input("bayar");

// Kurangi jumlah hutang di database
mysqli_query($conn, "UPDATE hutang SET jumlah = jumlah - $bayar WHERE id = '$id'");

response(["status" => "sukses"]);
?>