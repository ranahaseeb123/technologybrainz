<?php
require __DIR__ . '/../includes/admin.php';

tb_csrf_check();
$_SESSION = [];
session_regenerate_id(true);
session_destroy();
header('Location: login.php', true, 303);
