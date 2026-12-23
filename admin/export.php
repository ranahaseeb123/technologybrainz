<?php
// Downloads the submissions (with the list's current filters) as a CSV file for Excel or Google Sheets.
require __DIR__ . '/../includes/admin.php';
tb_admin_require_login();
$pdo = tb_admin_db();

[$filters, $where, $params] = tb_admin_filters();
$stmt = $pdo->prepare("SELECT s.id, s.created_at, s.form_type, s.source_page, s.name, s.email, s.phone, s.company, s.service,
        s.start_time, s.position, s.portfolio, s.message, s.email_status, (c.id IS NOT NULL) AS has_cv
    FROM tb_submissions s LEFT JOIN tb_cv_files c ON c.submission_id = s.id
    $where ORDER BY s.created_at DESC, s.id DESC");
$stmt->execute($params);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="technologybrainz-submissions-' . date('Y-m-d') . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF");   // lets Excel read UTF-8 correctly
fputcsv($out, ['ID', 'Date', 'Form', 'Page', 'Name', 'Email', 'Phone', 'Company', 'Service', 'Start', 'Position', 'LinkedIn or portfolio', 'Message', 'Email delivered', 'CV stored']);
while ($r = $stmt->fetch()) {
    $row = [$r['id'], $r['created_at'], $r['form_type'] === 'careers' ? 'Job application' : 'Contact request', $r['source_page'],
        $r['name'], $r['email'], $r['phone'], $r['company'], $r['service'], $r['start_time'], $r['position'], $r['portfolio'],
        $r['message'], $r['email_status'] === 'sent' ? 'Yes' : 'No', $r['has_cv'] ? 'Yes' : 'No'];
    // Stop spreadsheet apps from running visitor text as a formula.
    $row = array_map(function ($v) { $v = (string) $v; return preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v; }, $row);
    fputcsv($out, $row);
}
fclose($out);
