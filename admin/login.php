<?php
require __DIR__ . '/../includes/admin.php';

if (tb_admin_signed_in()) {
    header('Location: index.php', true, 303);
    exit;
}

$error = '';
$locked = empty($tbAdmin['username']) || empty($tbAdmin['password']);

if (!$locked && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    tb_csrf_check();
    $pdo = tb_admin_db();
    $ip = substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45);
    $maxTries = max(1, (int) ($tbAdmin['max_login_tries'] ?? 5));

    $pdo->prepare('DELETE FROM tb_login_attempts WHERE attempted_at < NOW() - INTERVAL 1 DAY')->execute();
    $count = $pdo->prepare('SELECT COUNT(*) FROM tb_login_attempts WHERE ip_address = ? AND attempted_at > NOW() - INTERVAL 15 MINUTE');
    $count->execute([$ip]);

    if ((int) $count->fetchColumn() >= $maxTries) {
        $error = 'Too many sign-in attempts. Please wait 15 minutes and try again.';
    } elseif (tb_admin_check_password((string) ($_POST['username'] ?? ''), (string) ($_POST['password'] ?? ''))) {
        $pdo->prepare('DELETE FROM tb_login_attempts WHERE ip_address = ?')->execute([$ip]);
        session_regenerate_id(true);
        $_SESSION = ['tb_admin_user' => $tbAdmin['username'], 'tb_admin_seen' => time()];
        header('Location: index.php', true, 303);
        exit;
    } else {
        $pdo->prepare('INSERT INTO tb_login_attempts (ip_address) VALUES (?)')->execute([$ip]);
        $error = 'The username or password is incorrect.';
    }
}

tb_admin_header('Sign in', false);
?>
<div class="login">
  <form class="panel login-panel" method="post" action="login.php">
    <h1 class="panel-title">Sign in to the admin panel</h1>
    <p class="muted">View contact requests and job applications from the website.</p>
<?php if ($locked): ?>
    <p class="notice notice-error" role="alert">The admin panel is locked. Set the admin username and password in config.php to sign in.</p>
<?php else: ?>
<?php if ($error): ?>
    <p class="notice notice-error" role="alert"><?= tb_h($error) ?></p>
<?php endif; ?>
    <?= tb_csrf_field() ?>
    <label class="field-label">Username<input class="field" type="text" name="username" autocomplete="username" required autofocus></label>
    <label class="field-label">Password<input class="field" type="password" name="password" autocomplete="current-password" required></label>
    <button class="btn btn-primary btn-block" type="submit">Sign in</button>
<?php endif; ?>
  </form>
</div>
<?php tb_admin_footer();
