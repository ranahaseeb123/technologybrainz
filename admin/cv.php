<?php
// Downloads a CV stored in the database (signed-in admins only).
require __DIR__ . '/../includes/admin.php';
tb_admin_require_login();
$pdo = tb_admin_db();

$stmt = $pdo->prepare('SELECT file_name, mime_type, file_size, content FROM tb_cv_files WHERE id = ?');
$stmt->execute([(int) ($_GET['id'] ?? 0)]);
$cv = $stmt->fetch();
if (!$cv) {
    tb_admin_fail('CV not found', 'This CV doesn’t exist. It may have been deleted with its submission.', 404);
}

$allowed = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
$name = preg_replace('/[^A-Za-z0-9._-]+/', '-', $cv['file_name']) ?: 'cv';
header_remove('Content-Security-Policy');
header("Content-Security-Policy: sandbox; default-src 'none'");
header('Content-Type: ' . (in_array($cv['mime_type'], $allowed, true) ? $cv['mime_type'] : 'application/octet-stream'));
header('Content-Disposition: attachment; filename="' . $name . '"');
header('Content-Length: ' . strlen($cv['content']));
echo $cv['content'];
