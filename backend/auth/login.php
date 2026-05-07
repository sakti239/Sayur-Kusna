<?php
// backend/auth/login.php
include_once __DIR__ . '/../config_cors.php'; // WAJIB ada di baris pertama
include_once __DIR__ . '/../db.php';
include_once __DIR__ . '/../helper.php';

header('Content-Type: application/json');

$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';

// Cari user berdasarkan username
$query = mysqli_query($conn, "SELECT * FROM user WHERE username='$username'");
$data = mysqli_fetch_assoc($query);

if ($data && $password == $data['password']) {
    // Simpan status login ke session
    $_SESSION['login'] = true;
    $_SESSION['user'] = $data['username'];
    
    echo json_encode(["status" => "sukses"]);
    exit;
} else {
    echo json_encode(["status" => "gagal", "message" => "Username atau password salah"]);
    exit;
}