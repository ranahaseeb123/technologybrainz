<?php
/**
 * Receives the home page, contact page and careers forms and emails them to the
 * address in config.php. The page script sends forms in the background and shows
 * the success message in the form card. Without JavaScript the visitor is sent back
 * to the page with ?form=sent (or ?form=error).
 */

define('TB_FORMS', true);
$config = require __DIR__ . '/config.php';
require __DIR__ . '/includes/mailer.php';
require __DIR__ . '/includes/db.php';

const TB_FORM_TYPES = ['contact', 'careers'];
$siteHost = strtolower(preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''));   // host without port
$wantsJson = ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'fetch'
    || strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

/** Ends the request with a success or error answer in the format the browser asked for. */
function tb_respond(bool $ok, string $message = '', int $status = 200): void
{
    global $wantsJson, $siteHost;
    if ($wantsJson) {
        http_response_code($ok ? 200 : $status);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['ok' => $ok, 'message' => $message]);
        exit;
    }
    // No JavaScript: go back to the page the form was on (same site only).
    $back = 'contact';
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    if ($referer !== '' && strtolower((string) parse_url($referer, PHP_URL_HOST)) === $siteHost) {
        $back = strtok(parse_url($referer, PHP_URL_PATH) ?: '/', '?');
    }
    $type = in_array($_POST['form_type'] ?? '', TB_FORM_TYPES, true) ? $_POST['form_type'] : 'contact';
    header('Location: ' . $back . '?form=' . ($ok ? 'sent' : 'error') . '#' . ($type === 'careers' ? 'apply' : 'contact'), true, 303);
    exit;
}

function tb_log(array $config, string $message): void
{
    $line = '[' . date('c') . '] form-handler: ' . $message;
    if (!empty($config['log_file'])) {
        @error_log($line . PHP_EOL, 3, $config['log_file']);
    } else {
        error_log($line);
    }
}

/** Trimmed, length-limited text field. */
function tb_field(string $key, int $max = 200): string
{
    $value = trim((string) ($_POST[$key] ?? ''));
    $value = preg_replace('/[^\P{C}\n\t]/u', '', $value) ?? '';   // drop control characters
    return function_exists('mb_substr') ? mb_substr($value, 0, $max) : substr($value, 0, $max);
}

function tb_e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/* ---------------- Basic request checks ---------------- */

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    tb_respond(false, 'Please send your message using the form on our website.', 405);
}

// Requests posted from another website are refused.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && $origin !== 'null' && strtolower((string) parse_url($origin, PHP_URL_HOST)) !== $siteHost) {
    tb_respond(false, 'This form can only be sent from the Technology Brainz website. Please refresh the page and try again.', 403);
}

// A file larger than post_max_size empties $_POST entirely.
if (empty($_POST) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
    tb_respond(false, 'Your CV is larger than ' . (int) $config['cv_max_mb'] . ' MB. Please upload a smaller PDF or Word file.', 413);
}

$type = $_POST['form_type'] ?? '';
if (!in_array($type, TB_FORM_TYPES, true)) {
    tb_respond(false, 'Something went wrong with the form. Please refresh the page and try again.', 400);
}

// Honeypot: people never see the "website" field, bots fill it in. Pretend it worked.
if (trim((string) ($_POST['website'] ?? '')) !== '') {
    tb_respond(true);
}

/* ---------------- Validation ---------------- */

$name  = tb_field('name', 100);
$email = tb_field('email', 254);
$phone = tb_field('phone', 40);
$errors = [];
if ($name === '') {
    $errors[] = 'Please enter your full name.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Please enter a valid email address, for example name@company.com.';
}

$fields = [];          // label => value, for the email
$attachments = [];
$page = tb_field('page', 60);

if ($type === 'contact') {
    $fields = [
        'Name'           => $name,
        'Email'          => $email,
        'Company'        => tb_field('company', 150),
        'Phone'          => $phone,
        'Service'        => tb_field('service', 120),
        'Start'          => tb_field('start', 120),
        'Project details'=> tb_field('details', 5000),
    ];
    $subjectTemplate = $config['subjects']['contact'];
    $position = '';
} else {
    $position  = tb_field('position', 150) ?: 'General application';
    $portfolio = tb_field('portfolio', 300);
    if ($portfolio !== '' && !preg_match('#^https?://#i', $portfolio)) {
        $portfolio = 'https://' . $portfolio;
    }
    if ($portfolio !== '' && !filter_var($portfolio, FILTER_VALIDATE_URL)) {
        $errors[] = 'Please enter the full link to your LinkedIn profile or portfolio, for example https://linkedin.com/in/your-name.';
    }
    $fields = [
        'Name'                  => $name,
        'Email'                 => $email,
        'Position'              => $position,
        'Phone'                 => $phone,
        'LinkedIn or portfolio' => $portfolio,
        'Why they want to join' => tb_field('message', 5000),
    ];
    $subjectTemplate = $config['subjects']['careers'];

    // CV upload
    $cv = $_FILES['cv'] ?? null;
    $maxBytes = (int) $config['cv_max_mb'] * 1024 * 1024;
    $allowed = array_map('strtolower', $config['cv_extensions']);
    if (!$cv || ($cv['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        $errors[] = 'Please attach your CV as a PDF or Word file.';
    } elseif (in_array($cv['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) || $cv['size'] > $maxBytes) {
        $errors[] = 'Your CV is larger than ' . (int) $config['cv_max_mb'] . ' MB. Please upload a smaller PDF or Word file.';
    } elseif ($cv['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($cv['tmp_name'])) {
        $errors[] = 'Your CV didn’t upload. Please choose the file again and resend your application.';
    } else {
        $ext = strtolower(pathinfo($cv['name'], PATHINFO_EXTENSION));
        $data = (string) file_get_contents($cv['tmp_name']);
        // Check the file's real content, not only its name.
        $signatures = ['pdf' => '%PDF', 'docx' => "PK\x03\x04", 'doc' => "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"];
        if (!in_array($ext, $allowed, true) || !isset($signatures[$ext]) || strncmp($data, $signatures[$ext], strlen($signatures[$ext])) !== 0) {
            $errors[] = 'Your CV must be a PDF or Word file (.' . implode(', .', $allowed) . '). Please choose a different file.';
        } else {
            $types = ['pdf' => 'application/pdf', 'doc' => 'application/msword', 'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            $safeName = preg_replace('/[^A-Za-z0-9]+/', '-', $name) ?: 'applicant';
            $attachments[] = ['name' => 'CV-' . trim($safeName, '-') . '.' . $ext, 'type' => $types[$ext], 'data' => $data];
        }
    }
}

if ($errors) {
    tb_respond(false, implode("\n", $errors), 422);   // one problem per line
}

/* ---------------- Rate limit (per visitor IP, per hour) ---------------- */

$limit = (int) ($config['rate_limit_per_hour'] ?? 0);
if ($limit > 0) {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = rtrim(sys_get_temp_dir(), '/\\') . DIRECTORY_SEPARATOR . 'tb-forms-' . sha1($ip . __DIR__) . '.json';
    $now = time();
    $hits = is_file($file) ? (json_decode((string) @file_get_contents($file), true) ?: []) : [];
    $hits = array_values(array_filter($hits, function ($t) use ($now) { return is_int($t) && $t > $now - 3600; }));
    if (count($hits) >= $limit) {
        tb_respond(false, 'You’ve sent several messages in the last hour. Please try again later, or email us directly at ' . $config['mail_to'] . '.', 429);
    }
    $hits[] = $now;
    @file_put_contents($file, json_encode($hits), LOCK_EX);
}

/* ---------------- Build and send the email ---------------- */

$subject = strtr($subjectTemplate, ['{name}' => $name, '{position}' => $position]);
$source = $type === 'careers' ? 'Careers page' : ($page === 'home' ? 'Home page' : 'Contact page');
$fields['Sent from'] = $source . ' (' . ($_SERVER['HTTP_HOST'] ?? '') . ')';
$fields['Date'] = date('j F Y, H:i T');

/* ---------------- Save to the database ---------------- */

$submissionId = 0;
$dbError = '';
try {
    $pdo = tb_db($config);
    if ($pdo) {
        $submissionId = tb_db_save_submission($pdo, [
            'form_type'   => $type,
            'source_page' => $source,
            'name'        => $name,
            'email'       => $email,
            'phone'       => $phone,
            'company'     => $fields['Company'] ?? '',
            'service'     => $fields['Service'] ?? '',
            'start_time'  => $fields['Start'] ?? '',
            'position'    => $position,
            'portfolio'   => $fields['LinkedIn or portfolio'] ?? '',
            'message'     => $fields['Project details'] ?? ($fields['Why they want to join'] ?? ''),
            'ip_address'  => substr($_SERVER['REMOTE_ADDR'] ?? '', 0, 45),
            'user_agent'  => substr($_SERVER['HTTP_USER_AGENT'] ?? '', 0, 255),
        ], $attachments[0] ?? null);
    }
} catch (Throwable $e) {
    $dbError = $e->getMessage();
    tb_log($config, 'database: ' . $dbError);
}

// Link to this submission in the admin panel (added to the email).
$adminLink = '';
if ($submissionId) {
    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    $adminLink = $scheme . '://' . ($_SERVER['HTTP_HOST'] ?? '') . $base . '/admin/view.php?id=' . $submissionId;
}

$text = $subject . "\n\n";
$rows = '';
foreach ($fields as $label => $value) {
    if ($value === '') {
        continue;
    }
    $text .= $label . ":\n" . $value . "\n\n";
    $rows .= '<tr><td style="padding:10px 14px;border-bottom:1px solid #e6e8f2;color:#5b6180;font-size:13px;width:170px;vertical-align:top">' . tb_e($label)
        . '</td><td style="padding:10px 14px;border-bottom:1px solid #e6e8f2;color:#0b0d2a;font-size:15px;line-height:1.5">' . nl2br(tb_e($value)) . '</td></tr>';
}
if ($attachments) {
    $text .= "CV: attached (" . $attachments[0]['name'] . ")\n";
    $rows .= '<tr><td style="padding:10px 14px;color:#5b6180;font-size:13px">CV</td><td style="padding:10px 14px;color:#0b0d2a;font-size:15px">Attached: ' . tb_e($attachments[0]['name']) . '</td></tr>';
}
$text .= "Reply to this email to answer " . $name . " directly.\n" . ($adminLink ? 'View in the admin panel: ' . $adminLink . "\n" : '');
$html = '<!doctype html><html><body style="margin:0;padding:24px;background:#f4f5fb;font-family:Arial,Helvetica,sans-serif">'
    . '<table role="presentation" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e6e8f2">'
    . '<tr><td style="padding:20px 24px;background:#0b0d2a;color:#ffffff;font-size:18px;font-weight:bold">' . tb_e($subject) . '</td></tr>'
    . '<tr><td style="padding:8px 10px"><table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">' . $rows . '</table></td></tr>'
    . '<tr><td style="padding:16px 24px;color:#5b6180;font-size:13px">Reply to this email to answer ' . tb_e($name) . ' directly.'
    . ($adminLink ? '<br><a href="' . tb_e($adminLink) . '" style="color:#4f46e5">View this submission in the admin panel</a>' : '') . '</td></tr>'
    . '</table></body></html>';

// A submission counts as received if it was emailed OR saved in the admin panel.
$mailError = '';
try {
    tb_send_mail($config, [
        'from' => $config['mail_from'], 'from_name' => $config['mail_from_name'],
        'to' => $config['mail_to'], 'to_name' => $config['mail_to_name'],
        'reply_to' => $email, 'reply_to_name' => $name,
        'subject' => $subject, 'text' => $text, 'html' => $html,
        'attachments' => $attachments,
    ]);
} catch (Throwable $e) {
    $mailError = $e->getMessage();
    tb_log($config, 'email: ' . $mailError);
}

if ($submissionId) {
    try {
        tb_db_set_email_status($pdo, $submissionId, $mailError === '' ? 'sent' : 'failed', $mailError);
    } catch (Throwable $e) {
        tb_log($config, 'database: ' . $e->getMessage());
    }
}

if ($mailError !== '' && !$submissionId) {
    $message = 'We couldn’t send your ' . ($type === 'careers' ? 'application' : 'message') . ' just now. Please try again in a few minutes, or email us directly at ' . $config['mail_to'] . '.';
    if (!empty($config['debug'])) {
        $message .= ' [email: ' . $mailError . ($dbError ? ' | database: ' . $dbError : '') . ']';
    }
    tb_respond(false, $message, 500);
}

/* ---------------- Optional confirmation email to the visitor ---------------- */

if (!empty($config['send_confirmation'])) {
    $thanks = $type === 'careers'
        ? "Thank you for applying to Technology Brainz for the $position role. Our hiring team will review your application and reply with next steps."
        : 'Thank you for contacting Technology Brainz. Our team has received your request and will get back to you soon.';
    try {
        tb_send_mail($config, [
            'from' => $config['mail_from'], 'from_name' => $config['mail_from_name'],
            'to' => $email, 'to_name' => $name,
            'reply_to' => $config['mail_to'], 'reply_to_name' => $config['mail_to_name'],
            'subject' => $type === 'careers' ? 'We received your application' : 'We received your message',
            'text' => "Hi $name,\n\n$thanks\n\nTechnology Brainz\n" . $config['mail_to'] . "\n",
            'html' => '<p>Hi ' . tb_e($name) . ',</p><p>' . tb_e($thanks) . '</p><p>Technology Brainz<br>' . tb_e($config['mail_to']) . '</p>',
        ]);
    } catch (Throwable $e) {
        tb_log($config, 'confirmation email: ' . $e->getMessage());   // the main email was sent, so still a success
    }
}

tb_respond(true, $type === 'careers' ? 'Application sent.' : 'Message sent.');
