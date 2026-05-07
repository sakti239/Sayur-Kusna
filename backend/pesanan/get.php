<?php
include_once 'config_cors.php';
include __DIR__ . "/../db.php";

$q = mysqli_query($conn,"SELECT * FROM pesanan ORDER BY id DESC");

$data=[];
while($d=mysqli_fetch_assoc($q)){
    $data[]=$d;
}

echo json_encode($data);