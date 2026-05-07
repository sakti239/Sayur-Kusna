<?php
include_once 'config_cors.php';
session_start();
session_destroy();
echo "logout";