<?php
include_once '../config_cors.php';
include __DIR__ . "/../db.php";
include_once '../helper.php';

$id = $_POST['id'];
mysqli_query($conn, "DELETE FROM pesanan WHERE id='$id'");

// Kita kirim jawaban dalam format JSON yang rapi
response(["status" => "sukses"]); 
?>