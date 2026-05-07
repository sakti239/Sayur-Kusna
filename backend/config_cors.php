<?php
// backend/config_cors.php
header("Access-Control-Allow-Origin: https://sayurkusna.infinityfreeapp.com"); 
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Credentials: true"); // Penting untuk Login

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit;
}

// Pengaturan Session yang aman untuk HTTPS
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => 'sayurkusna.infinityfreeapp.com', // Ganti dengan domainmu
        'secure' => true,
        'httponly' => true,
        'samesite' => 'None', // Wajib untuk integrasi antar-domain/subdomain
    ]);
    session_start();
}