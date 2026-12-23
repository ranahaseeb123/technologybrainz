<?php
/**
 * Optional: run or check database migrations from the command line (SSH or cPanel Terminal).
 *   php includes/migrate.php          apply pending migrations
 *   php includes/migrate.php status   list applied and pending migrations
 * You don't need this normally: migrations also run automatically on the first website request.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}

define('TB_FORMS', true);
$config = require __DIR__ . '/../config.php';
require __DIR__ . '/db.php';

try {
    $config['db']['enabled'] = true;
    $pdo = tb_db($config);   // connecting already applies pending migrations
    $applied = tb_migrations_applied($pdo);
    foreach (tb_migration_files() as $version => $path) {
        echo (in_array($version, $applied, true) ? '[applied] ' : '[pending] ') . $version . PHP_EOL;
    }
    echo 'Database is up to date.' . PHP_EOL;
} catch (Throwable $e) {
    fwrite(STDERR, 'Error: ' . $e->getMessage() . PHP_EOL);
    exit(1);
}
