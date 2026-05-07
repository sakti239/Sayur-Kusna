<?php
include_once 'config_cors.php';
include __DIR__ . "/../db.php";
include "../helper.php";

$q = mysqli_query($conn,"SELECT * FROM hutang WHERE status!='lunas'");

$data=[];
while($d=mysqli_fetch_assoc($q)){
    $data[]=$d;
}

response($data);