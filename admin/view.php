<?php
require __DIR__ . '/../includes/admin.php';
tb_admin_require_login();
$pdo = tb_admin_db();

$id = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);

// Actions: mark as unread, delete
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    tb_csrf_check();
    $action = $_POST['action'] ?? '';
    if ($action === 'delete') {
        $pdo->prepare('DELETE FROM tb_submissions WHERE id = ?')->execute([$id]);   // the CV is removed with it
        $_SESSION['tb_flash'] = 'The submission was deleted.';
        header('Location: index.php', true, 303);
        exit;
    }
    if ($action === 'unread') {
        $pdo->prepare('UPDATE tb_submissions SET is_read = 0 WHERE id = ?')->execute([$id]);
        $_SESSION['tb_flash'] = 'Marked as unread.';
        header('Location: index.php', true, 303);
        exit;
    }
}

$stmt = $pdo->prepare('SELECT * FROM tb_submissions WHERE id = ?');
$stmt->execute([$id]);
$s = $stmt->fetch();
if (!$s) {
    http_response_code(404);
    tb_admin_header('Not found');
    echo '<div class="panel empty"><p class="empty-title">This submission doesn’t exist</p><p class="muted">It may have been deleted.</p><p><a class="btn btn-secondary" href="index.php">Back to submissions</a></p></div>';
    tb_admin_footer();
    exit;
}
if (!$s['is_read']) {
    $pdo->prepare('UPDATE tb_submissions SET is_read = 1 WHERE id = ?')->execute([$id]);
}

$cvStmt = $pdo->prepare('SELECT id, file_name, file_size FROM tb_cv_files WHERE submission_id = ?');
$cvStmt->execute([$id]);
$cv = $cvStmt->fetch();

$isCareers = $s['form_type'] === 'careers';
$fields = $isCareers
    ? ['Position' => $s['position'], 'Phone' => $s['phone'], 'LinkedIn or portfolio' => $s['portfolio'], 'Why they want to join' => $s['message']]
    : ['Company' => $s['company'], 'Phone' => $s['phone'], 'Service' => $s['service'], 'Start' => $s['start_time'], 'Project details' => $s['message']];
$replySubject = $isCareers ? 'Your application to Technology Brainz' : 'Your request to Technology Brainz';

tb_admin_header($s['name']);
?>
<p class="back"><a class="link" href="index.php">← All submissions</a></p>
<div class="page-head">
  <div>
    <span class="tag tag-<?= tb_h($s['form_type']) ?>"><?= $isCareers ? 'Job application' : 'Contact request' ?></span>
    <h1 class="page-title"><?= tb_h($s['name']) ?></h1>
    <p class="muted"><?= tb_h(tb_admin_date($s['created_at'])) ?> · <?= tb_h($s['source_page']) ?></p>
  </div>
  <div class="actions">
    <a class="btn btn-primary" href="mailto:<?= tb_h(rawurlencode($s['email'])) ?>?subject=<?= tb_h(rawurlencode($replySubject)) ?>">Reply by email</a>
    <form method="post" action="view.php"><?= tb_csrf_field() ?><input type="hidden" name="id" value="<?= (int) $s['id'] ?>"><button class="btn btn-secondary" type="submit" name="action" value="unread">Mark as unread</button></form>
    <form method="post" action="view.php" data-confirm="Delete this submission<?= $cv ? ' and its CV' : '' ?>? This can’t be undone."><?= tb_csrf_field() ?><input type="hidden" name="id" value="<?= (int) $s['id'] ?>"><button class="btn btn-danger" type="submit" name="action" value="delete">Delete</button></form>
  </div>
</div>

<?php if ($s['email_status'] === 'failed'): ?>
<p class="notice notice-warn">The notification email for this submission was not delivered, so it is only saved here.<?= $s['email_error'] !== '' ? ' Reason: ' . tb_h($s['email_error']) : '' ?></p>
<?php endif; ?>

<div class="detail-grid">
  <div class="panel">
    <h2 class="panel-title">Details</h2>
    <dl class="details">
      <dt>Email</dt><dd><a class="link" href="mailto:<?= tb_h(rawurlencode($s['email'])) ?>"><?= tb_h($s['email']) ?></a></dd>
<?php foreach ($fields as $label => $value): if ($value === '') continue; ?>
      <dt><?= tb_h($label) ?></dt>
      <dd><?php if ($label === 'LinkedIn or portfolio' && preg_match('#^https?://#i', $value)): ?><a class="link" href="<?= tb_h($value) ?>" target="_blank" rel="noopener noreferrer nofollow"><?= tb_h($value) ?></a><?php elseif ($label === 'Phone'): ?><a class="link" href="tel:<?= tb_h(preg_replace('/[^0-9+]/', '', $value)) ?>"><?= tb_h($value) ?></a><?php else: ?><span class="pre"><?= tb_h($value) ?></span><?php endif; ?></dd>
<?php endforeach; ?>
    </dl>
  </div>
  <aside class="side">
<?php if ($isCareers): ?>
    <div class="panel">
      <h2 class="panel-title">CV</h2>
<?php if ($cv): ?>
      <p class="file"><span class="file-icon" aria-hidden="true"><?= tb_h(strtoupper(pathinfo($cv['file_name'], PATHINFO_EXTENSION))) ?></span><span><?= tb_h($cv['file_name']) ?><span class="sub"><?= tb_h(tb_format_bytes((int) $cv['file_size'])) ?></span></span></p>
      <a class="btn btn-primary btn-block" href="cv.php?id=<?= (int) $cv['id'] ?>">Download CV</a>
<?php else: ?>
      <p class="muted"><?= tb_h($s['cv_note'] !== '' ? $s['cv_note'] : 'No CV stored.') ?></p>
<?php endif; ?>
    </div>
<?php endif; ?>
    <div class="panel">
      <h2 class="panel-title">Delivery</h2>
      <dl class="details details-compact">
        <dt>Email to inbox</dt><dd><span class="status status-<?= tb_h($s['email_status']) ?>"><?= $s['email_status'] === 'sent' ? 'Delivered' : ($s['email_status'] === 'failed' ? 'Not delivered' : 'Pending') ?></span></dd>
        <dt>Submission ID</dt><dd>#<?= (int) $s['id'] ?></dd>
        <dt>IP address</dt><dd><?= tb_h($s['ip_address']) ?></dd>
        <dt>Browser</dt><dd class="sub"><?= tb_h($s['user_agent']) ?></dd>
      </dl>
    </div>
  </aside>
</div>
<?php tb_admin_footer();
