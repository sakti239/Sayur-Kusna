<?php
include_once __DIR__ . '/config_cors.php';
date_default_timezone_set("Asia/Jakarta");

function input($key){
    return $_POST[$key] ?? null;
}

function response($data){
    echo json_encode($data);
    exit;
}
?>