<?php
// backend/hutang/delete.php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";
include_once '../helper.php';

$id = $_POST['id'];

// Pastikan menghapus dari tabel hutang, bukan pesanan
$query = mysqli_query($conn, "DELETE FROM hutang WHERE id='$id'");

if($query) {
    echo json_encode(["status" => "sukses"]);
} else {
    echo json_encode(["status" => "gagal"]);
}
?>