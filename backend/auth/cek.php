<?php
include_once 'config_cors.php';
session_start();

if (isset($_SESSION['login'])) {
    echo "login";
} else {
    echo "belum";
}