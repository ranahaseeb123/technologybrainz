<?php
require __DIR__ . '/../includes/admin.php';
tb_admin_require_login();
$pdo = tb_admin_db();

[$filters, $where, $params] = tb_admin_filters();
$perPage = max(5, (int) ($tbAdmin['per_page'] ?? 25));

// Totals for the summary cards
$stats = $pdo->query("SELECT COUNT(*) AS total,
    SUM(form_type = 'contact') AS contact,
    SUM(form_type = 'careers') AS careers,
    SUM(is_read = 0) AS unread,
    SUM(email_status = 'failed') AS failed
    FROM tb_submissions")->fetch();

$count = $pdo->prepare("SELECT COUNT(*) FROM tb_submissions s $where");
$count->execute($params);
$total = (int) $count->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));
$page = min($pages, max(1, (int) ($_GET['page'] ?? 1)));

$list = $pdo->prepare("SELECT s.id, s.form_type, s.source_page, s.name, s.email, s.company, s.service, s.position,
        s.email_status, s.is_read, s.created_at, s.cv_note, c.id AS cv_id
    FROM tb_submissions s
    LEFT JOIN tb_cv_files c ON c.submission_id = s.id
    $where
    ORDER BY s.created_at DESC, s.id DESC
    LIMIT $perPage OFFSET " . (($page - 1) * $perPage));
$list->execute($params);
$rows = $list->fetchAll();

$flash = $_SESSION['tb_flash'] ?? '';
unset($_SESSION['tb_flash']);

tb_admin_header('Submissions');
?>
<div class="page-head">
  <div>
    <h1 class="page-title">Submissions</h1>
    <p class="muted">Every message from the home page, contact page and careers forms.</p>
  </div>
  <a class="btn btn-secondary" href="export.php?<?= tb_h(tb_admin_query($filters)) ?>">Export CSV</a>
</div>

<?php if ($flash): ?><p class="notice notice-success" role="status"><?= tb_h($flash) ?></p><?php endif; ?>

<div class="stats">
  <a class="stat<?= $filters['type'] === '' && $filters['status'] === '' ? ' is-active' : '' ?>" href="index.php"><span class="stat-value"><?= (int) $stats['total'] ?></span><span class="stat-label">All submissions</span></a>
  <a class="stat<?= $filters['type'] === 'contact' ? ' is-active' : '' ?>" href="?type=contact"><span class="stat-value"><?= (int) $stats['contact'] ?></span><span class="stat-label">Contact requests</span></a>
  <a class="stat<?= $filters['type'] === 'careers' ? ' is-active' : '' ?>" href="?type=careers"><span class="stat-value"><?= (int) $stats['careers'] ?></span><span class="stat-label">Job applications</span></a>
  <a class="stat stat-accent<?= $filters['status'] === 'unread' ? ' is-active' : '' ?>" href="?status=unread"><span class="stat-value"><?= (int) $stats['unread'] ?></span><span class="stat-label">Unread</span></a>
<?php if ((int) $stats['failed'] > 0): ?>
  <a class="stat stat-warn<?= $filters['status'] === 'failed' ? ' is-active' : '' ?>" href="?status=failed"><span class="stat-value"><?= (int) $stats['failed'] ?></span><span class="stat-label">Email not delivered</span></a>
<?php endif; ?>
</div>

<form class="toolbar" method="get" action="index.php">
  <input class="field toolbar-search" type="search" name="q" value="<?= tb_h($filters['q']) ?>" placeholder="Search name, email, company, position or message" aria-label="Search submissions">
  <select class="field" name="type" aria-label="Form">
    <option value="">All forms</option>
    <option value="contact"<?= $filters['type'] === 'contact' ? ' selected' : '' ?>>Contact requests</option>
    <option value="careers"<?= $filters['type'] === 'careers' ? ' selected' : '' ?>>Job applications</option>
  </select>
  <select class="field" name="status" aria-label="Status">
    <option value="">Any status</option>
    <option value="unread"<?= $filters['status'] === 'unread' ? ' selected' : '' ?>>Unread</option>
    <option value="failed"<?= $filters['status'] === 'failed' ? ' selected' : '' ?>>Email not delivered</option>
  </select>
  <button class="btn btn-primary" type="submit">Filter</button>
<?php if ($filters['q'] !== '' || $filters['type'] !== '' || $filters['status'] !== ''): ?>
  <a class="btn btn-ghost" href="index.php">Clear</a>
<?php endif; ?>
</form>

<?php if (!$rows): ?>
<div class="panel empty">
  <p class="empty-title"><?= (int) $stats['total'] === 0 ? 'No submissions yet' : 'Nothing matches these filters' ?></p>
  <p class="muted"><?= (int) $stats['total'] === 0 ? 'New contact requests and job applications will appear here.' : 'Try a different search or clear the filters.' ?></p>
</div>
<?php else: ?>
<div class="panel table-wrap">
  <table class="table">
    <thead><tr><th>Date</th><th>Form</th><th>From</th><th>About</th><th>CV</th><th>Email</th></tr></thead>
    <tbody>
<?php foreach ($rows as $r): ?>
      <tr class="<?= $r['is_read'] ? '' : 'is-unread' ?>">
        <td class="nowrap" data-label="Date"><?= tb_h(tb_admin_date($r['created_at'])) ?></td>
        <td data-label="Form"><span class="tag tag-<?= tb_h($r['form_type']) ?>"><?= $r['form_type'] === 'careers' ? 'Application' : 'Contact' ?></span></td>
        <td data-label="From"><a class="row-link" href="view.php?id=<?= (int) $r['id'] ?>"><?php if (!$r['is_read']): ?><span class="dot" aria-label="Unread"></span><?php endif; ?><?= tb_h($r['name']) ?></a><span class="sub"><?= tb_h($r['email']) ?></span></td>
        <td data-label="About"><?= tb_h($r['form_type'] === 'careers' ? $r['position'] : implode(' · ', array_filter([$r['service'], $r['company']], 'strlen'))) ?><span class="sub"><?= tb_h($r['source_page']) ?></span></td>
        <td data-label="CV"><?php if ($r['cv_id']): ?><a class="link" href="cv.php?id=<?= (int) $r['cv_id'] ?>">Download</a><?php elseif ($r['cv_note'] !== ''): ?><span class="sub">In email only</span><?php else: ?><span class="sub">–</span><?php endif; ?></td>
        <td data-label="Email"><span class="status status-<?= tb_h($r['email_status']) ?>"><?= $r['email_status'] === 'sent' ? 'Delivered' : ($r['email_status'] === 'failed' ? 'Not delivered' : 'Pending') ?></span></td>
      </tr>
<?php endforeach; ?>
    </tbody>
  </table>
</div>
<?php if ($pages > 1): ?>
<nav class="pager" aria-label="Pages">
  <?php if ($page > 1): ?><a class="btn btn-secondary" href="?<?= tb_h(tb_admin_query($filters, ['page' => $page - 1])) ?>">Previous</a><?php endif; ?>
  <span class="muted">Page <?= $page ?> of <?= $pages ?> · <?= $total ?> submissions</span>
  <?php if ($page < $pages): ?><a class="btn btn-secondary" href="?<?= tb_h(tb_admin_query($filters, ['page' => $page + 1])) ?>">Next</a><?php endif; ?>
</nav>
<?php endif; ?>
<?php endif; ?>
<?php tb_admin_footer();
