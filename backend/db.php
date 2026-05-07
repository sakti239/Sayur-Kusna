<?php
// Gunakan __DIR__ agar server tidak bingung mencari lokasi file
include_once __DIR__ . '/config_cors.php'; 

$conn = mysqli_connect(
  "sql113.infinityfree.com", 
  "if0_41841808",             
  "Helaa239",                  
  "if0_41841808_sayurkusna1"   
);

if (!$conn) {
    // Jika gagal, server akan memberi tahu alasannya
    die("Koneksi gagal: " . mysqli_connect_error()); 
}
?>