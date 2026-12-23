<?php
/**
 * Shared code for the admin panel (admin/*.php): settings, database,
 * sign-in, session, CSRF protection and the page layout.
 */

define('TB_FORMS', true);
$config = require __DIR__ . '/../config.php';
require __DIR__ . '/db.php';

// Never cache or index admin pages; never allow them inside frames.
header('X-Robots-Tag: noindex, nofollow');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'; form-action 'self'");
header('Cache-Control: no-store');

$tbAdmin = $config['admin'] ?? [];
$tbHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';

session_name('tb_admin');
session_set_cookie_params([
    'lifetime' => 0,
    'path'     => rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/admin/x')), '/') . '/',
    'secure'   => $tbHttps,
    'httponly' => true,
    'samesite' => 'Strict',
]);
session_start();

function tb_h($value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');
}

/** Database connection for admin pages; shows a clear error page if it fails. */
function tb_admin_db(): PDO
{
    global $config;
    try {
        $pdo = tb_db($config);
    } catch (Throwable $e) {
        error_log('admin database: ' . $e->getMessage());
        if (strpos($e->getMessage(), 'Database migration') === 0) {
            tb_admin_fail('The database update failed', $e->getMessage() . ' Fix or remove that file in includes/migrations, then reload this page.');
        }
        tb_admin_fail('Can’t connect to the database', 'Check the database name, username and password in config.php ("db" section).'
            . (!empty($config['debug']) ? ' Details: ' . $e->getMessage() : ''));
    }
    if (!$pdo) {
        tb_admin_fail('The database is turned off', 'Set "enabled" to true in the "db" section of config.php to store and view submissions.');
    }
    return $pdo;
}

function tb_admin_fail(string $title, string $text, int $status = 503): void
{
    http_response_code($status);
    tb_admin_header($title, false);
    echo '<div class="panel notice notice-error"><h1 class="panel-title">' . tb_h($title) . '</h1><p>' . tb_h($text) . '</p></div>';
    tb_admin_footer();
    exit;
}

function tb_admin_signed_in(): bool
{
    global $tbAdmin;
    if (empty($_SESSION['tb_admin_user'])) {
        return false;
    }
    $idle = (int) ($tbAdmin['session_minutes'] ?? 120) * 60;
    if (time() - (int) ($_SESSION['tb_admin_seen'] ?? 0) > $idle) {
        $_SESSION = [];
        session_regenerate_id(true);
        return false;
    }
    $_SESSION['tb_admin_seen'] = time();
    return true;
}

/** Sends visitors who are not signed in to the sign-in page. */
function tb_admin_require_login(): void
{
    if (!tb_admin_signed_in()) {
        header('Location: login.php', true, 303);
        exit;
    }
}

function tb_admin_check_password(string $username, string $password): bool
{
    global $tbAdmin;
    $expectedUser = (string) ($tbAdmin['username'] ?? '');
    $stored = (string) ($tbAdmin['password'] ?? '');
    if ($expectedUser === '' || $stored === '') {
        return false;
    }
    $userOk = hash_equals($expectedUser, $username);
    $passOk = preg_match('/^\$(2y|2b|argon2i|argon2id)\$/', $stored)
        ? password_verify($password, $stored)
        : hash_equals($stored, $password);
    return $userOk && $passOk;
}

function tb_csrf_token(): string
{
    if (empty($_SESSION['tb_csrf'])) {
        $_SESSION['tb_csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['tb_csrf'];
}

function tb_csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . tb_h(tb_csrf_token()) . '">';
}

/** Stops POST requests that do not carry this session's token. */
function tb_csrf_check(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !hash_equals(tb_csrf_token(), (string) ($_POST['csrf'] ?? ''))) {
        tb_admin_fail('This action expired', 'Please go back, refresh the page and try again.', 400);
    }
}

function tb_admin_header(string $title, bool $nav = true): void
{
    $current = basename($_SERVER['SCRIPT_NAME'] ?? '');
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
        . '<meta name="robots" content="noindex, nofollow"><title>' . tb_h($title) . ' | Technology Brainz admin</title>'
        . '<link rel="icon" href="../favicon.ico" sizes="any"><link rel="stylesheet" href="admin.css"><script src="admin.js" defer></script></head><body>'
        . '<header class="topbar"><div class="topbar-inner"><a class="brand" href="index.php"><img src="../images/favicon.svg" alt="" width="30" height="30"><span>Technology Brainz <span class="brand-sub">Admin</span></span></a>';
    if ($nav && tb_admin_signed_in()) {
        echo '<nav class="topnav"><a class="topnav-link' . ($current === 'index.php' ? ' is-current' : '') . '" href="index.php">Submissions</a>'
            . '<a class="topnav-link" href="../" target="_blank" rel="noopener">View website</a>'
            . '<form method="post" action="logout.php">' . tb_csrf_field() . '<button class="topnav-link topnav-button" type="submit">Sign out</button></form></nav>';
    }
    echo '</div></header><main class="main">';
}

function tb_admin_footer(): void
{
    echo '</main></body></html>';
}

function tb_admin_date(string $datetime): string
{
    $t = strtotime($datetime);
    return $t ? date('j M Y, H:i', $t) : $datetime;
}

/**
 * Reads the list filters from the query string (type, status, q) and returns
 * [filters, SQL WHERE clause, parameters]. Used by the list and the CSV export.
 */
function tb_admin_filters(): array
{
    $type = in_array($_GET['type'] ?? '', ['contact', 'careers'], true) ? $_GET['type'] : '';
    $status = in_array($_GET['status'] ?? '', ['unread', 'failed'], true) ? $_GET['status'] : '';
    $q = trim((string) ($_GET['q'] ?? ''));
    $q = function_exists('mb_substr') ? mb_substr($q, 0, 100) : substr($q, 0, 100);

    $where = [];
    $params = [];
    if ($type !== '') {
        $where[] = 's.form_type = ?';
        $params[] = $type;
    }
    if ($status === 'unread') {
        $where[] = 's.is_read = 0';
    } elseif ($status === 'failed') {
        $where[] = "s.email_status = 'failed'";
    }
    if ($q !== '') {
        $where[] = '(s.name LIKE ? OR s.email LIKE ? OR s.company LIKE ? OR s.position LIKE ? OR s.service LIKE ? OR s.phone LIKE ? OR s.message LIKE ?)';
        $like = '%' . addcslashes($q, '%_\\') . '%';
        array_push($params, $like, $like, $like, $like, $like, $like, $like);
    }
    return [['type' => $type, 'status' => $status, 'q' => $q], $where ? 'WHERE ' . implode(' AND ', $where) : '', $params];
}

/** Builds a query string from the current filters plus changes. */
function tb_admin_query(array $filters, array $changes = []): string
{
    return http_build_query(array_filter(array_merge($filters, $changes), function ($v) { return $v !== '' && $v !== null && $v !== 1; }));
}
