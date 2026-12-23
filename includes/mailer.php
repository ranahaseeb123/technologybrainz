<?php
/**
 * Small, dependency-free email sender used by form-handler.php.
 * Builds a MIME message (text + HTML, optional attachments) and sends it
 * over SMTP (SSL, STARTTLS or plain, with login) or PHP's mail().
 */

if (!defined('TB_FORMS')) {
    http_response_code(403);
    exit;
}

/** Removes characters that could inject extra email headers. */
function tb_header_safe(string $value): string
{
    return trim(preg_replace('/[\r\n\t\0]+/', ' ', $value));
}

/** Encodes a header value (subject or display name) only when it needs it. */
function tb_encode_header(string $value): string
{
    $value = tb_header_safe($value);
    return preg_match('/[^\x20-\x7E]/', $value) ? '=?UTF-8?B?' . base64_encode($value) . '?=' : $value;
}

/** "Name" <address> */
function tb_address(string $email, string $name = ''): string
{
    $email = tb_header_safe($email);
    if ($name === '') {
        return '<' . $email . '>';
    }
    $name = tb_encode_header(str_replace(['"', '\\'], '', $name));
    return (strpos($name, '=?') === 0 ? $name : '"' . $name . '"') . ' <' . $email . '>';
}

/**
 * Builds the message.
 * $mail keys: from, from_name, to, to_name, reply_to, reply_to_name, subject, text, html,
 *             attachments (list of ['name' => ..., 'type' => ..., 'data' => raw bytes])
 * Returns ['headers' => [...lines], 'body' => string] without To/Subject (added by the transport).
 */
function tb_build_message(array $mail): array
{
    $eol = "\r\n";
    $domain = substr(strrchr($mail['from'], '@'), 1) ?: 'localhost';
    $headers = [
        'Date: ' . date('r'),
        'From: ' . tb_address($mail['from'], $mail['from_name'] ?? ''),
        'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $domain . '>',
        'MIME-Version: 1.0',
        'X-Mailer: Technology Brainz website',
    ];
    if (!empty($mail['reply_to'])) {
        $headers[] = 'Reply-To: ' . tb_address($mail['reply_to'], $mail['reply_to_name'] ?? '');
    }

    $alt = 'alt-' . bin2hex(random_bytes(8));
    $alternative = '--' . $alt . $eol
        . 'Content-Type: text/plain; charset=UTF-8' . $eol
        . 'Content-Transfer-Encoding: base64' . $eol . $eol
        . chunk_split(base64_encode($mail['text'])) . $eol
        . '--' . $alt . $eol
        . 'Content-Type: text/html; charset=UTF-8' . $eol
        . 'Content-Transfer-Encoding: base64' . $eol . $eol
        . chunk_split(base64_encode($mail['html'])) . $eol
        . '--' . $alt . '--' . $eol;

    if (empty($mail['attachments'])) {
        $headers[] = 'Content-Type: multipart/alternative; boundary="' . $alt . '"';
        return ['headers' => $headers, 'body' => $alternative];
    }

    $mixed = 'mixed-' . bin2hex(random_bytes(8));
    $headers[] = 'Content-Type: multipart/mixed; boundary="' . $mixed . '"';
    $body = '--' . $mixed . $eol
        . 'Content-Type: multipart/alternative; boundary="' . $alt . '"' . $eol . $eol
        . $alternative;
    foreach ($mail['attachments'] as $file) {
        $name = tb_header_safe(str_replace('"', '', $file['name']));
        $body .= '--' . $mixed . $eol
            . 'Content-Type: ' . tb_header_safe($file['type']) . '; name="' . $name . '"' . $eol
            . 'Content-Transfer-Encoding: base64' . $eol
            . 'Content-Disposition: attachment; filename="' . $name . '"' . $eol . $eol
            . chunk_split(base64_encode($file['data'])) . $eol;
    }
    $body .= '--' . $mixed . '--' . $eol;
    return ['headers' => $headers, 'body' => $body];
}

/** Sends a message with the transport chosen in config.php. Throws RuntimeException on failure. */
function tb_send_mail(array $config, array $mail): void
{
    $message = tb_build_message($mail);
    $to = tb_address($mail['to'], $mail['to_name'] ?? '');
    $subject = tb_encode_header($mail['subject']);

    if (($config['transport'] ?? 'smtp') === 'mail') {
        $ok = mail($to, $subject, $message['body'], implode("\r\n", $message['headers']), '-f' . tb_header_safe($mail['from']));
        if (!$ok) {
            throw new RuntimeException('PHP mail() could not send the message.');
        }
        return;
    }

    $data = implode("\r\n", array_merge(['To: ' . $to, 'Subject: ' . $subject], $message['headers']))
        . "\r\n\r\n" . $message['body'];
    tb_smtp_send($config['smtp'], $mail['from'], [$mail['to']], $data);
}

/** Minimal SMTP client: SSL (465), STARTTLS (587) or plain, with AUTH PLAIN/LOGIN. */
function tb_smtp_send(array $smtp, string $from, array $recipients, string $data): void
{
    $host = $smtp['host'] ?? '';
    $port = (int) ($smtp['port'] ?? 587);
    $encryption = strtolower($smtp['encryption'] ?? 'tls');
    $timeout = (int) ($smtp['timeout'] ?? 15);
    if ($host === '') {
        throw new RuntimeException('SMTP host is not set in config.php.');
    }

    $context = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'SNI_enabled' => true, 'peer_name' => $host]]);
    $remote = ($encryption === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $socket = @stream_socket_client($remote, $errno, $errstr, $timeout, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        throw new RuntimeException("SMTP connection to $remote failed: $errstr ($errno)");
    }
    stream_set_timeout($socket, $timeout);

    $read = function () use ($socket): array {
        $text = '';
        while (($line = fgets($socket, 1024)) !== false) {
            $text .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') {
                break;
            }
        }
        if ($text === '') {
            throw new RuntimeException('SMTP server closed the connection.');
        }
        return [(int) substr($text, 0, 3), $text];
    };
    $command = function (string $line, array $expect, string $logAs = '') use ($socket, $read): string {
        fwrite($socket, $line . "\r\n");
        [$code, $text] = $read();
        if (!in_array($code, $expect, true)) {
            throw new RuntimeException('SMTP ' . ($logAs ?: strtok($line, ' ')) . ' failed: ' . trim($text));
        }
        return $text;
    };

    try {
        [$code, $text] = $read();
        if ($code !== 220) {
            throw new RuntimeException('SMTP greeting failed: ' . trim($text));
        }
        $helo = preg_replace('/[^a-z0-9.\-]/i', '', $_SERVER['SERVER_NAME'] ?? '') ?: 'localhost';
        $features = $command('EHLO ' . $helo, [250]);

        if ($encryption === 'tls') {
            $command('STARTTLS', [220]);
            $method = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0);
            if (!stream_socket_enable_crypto($socket, true, $method)) {
                throw new RuntimeException('SMTP STARTTLS encryption failed.');
            }
            $features = $command('EHLO ' . $helo, [250]);
        }

        $user = (string) ($smtp['username'] ?? '');
        if ($user !== '') {
            $pass = (string) ($smtp['password'] ?? '');
            if (preg_match('/AUTH[ =][^\r\n]*\bPLAIN\b/i', $features)) {
                $command('AUTH PLAIN ' . base64_encode("\0" . $user . "\0" . $pass), [235], 'AUTH PLAIN');
            } else {
                $command('AUTH LOGIN', [334]);
                $command(base64_encode($user), [334], 'AUTH LOGIN username');
                $command(base64_encode($pass), [235], 'AUTH LOGIN password');
            }
        }

        $command('MAIL FROM:<' . tb_header_safe($from) . '>', [250]);
        foreach ($recipients as $rcpt) {
            $command('RCPT TO:<' . tb_header_safe($rcpt) . '>', [250, 251]);
        }
        $command('DATA', [354]);
        $data = preg_replace('/^\./m', '..', str_replace(["\r\n", "\r", "\n"], ["\n", "\n", "\r\n"], $data)); // dot-stuffing
        $command($data . "\r\n.", [250], 'message');
        $command('QUIT', [221]);
    } finally {
        fclose($socket);
    }
}
