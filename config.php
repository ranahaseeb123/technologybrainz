<?php
/**
 * Technology Brainz: form settings
 * --------------------------------------------------------------------------
 * Used by form-handler.php for the home page, contact page and careers forms.
 * Update the values marked "UPDATE ON LIVE SERVER" after uploading the site.
 *
 * SECURITY: once you add a real SMTP password, do not commit this file to a
 * public GitHub repository. Edit it directly on the live server instead.
 */

if (!defined('TB_FORMS')) {          // block direct access in the browser
    http_response_code(403);
    exit;
}

return [

    /* ---------------- Where submissions go ---------------- */

    // Every form submission is emailed here.
    'mail_to'        => 'info@technologybrainz.com',
    'mail_to_name'   => 'Technology Brainz',

    // The "From" address of the emails. Use an address on your own domain
    // (it must exist on your mail server), or emails may land in spam.
    'mail_from'      => 'no-reply@technologybrainz.com',   // UPDATE ON LIVE SERVER if needed
    'mail_from_name' => 'Technology Brainz Website',

    // Email subjects ({name} is replaced with the visitor's name).
    'subjects' => [
        'contact' => 'New consultation request from {name}',
        'careers' => 'New job application: {position} ({name})',
    ],

    /* ---------------- How emails are sent ---------------- */

    // 'smtp' (recommended: reliable delivery) or 'mail' (PHP's built-in mail()).
    'transport' => 'smtp',

    // SMTP details from your hosting or email provider (cPanel > Email Accounts >
    // Connect Devices, Google Workspace, Zoho, Microsoft 365 etc.).
    'smtp' => [
        'host'       => 'mail.technologybrainz.com',   // UPDATE ON LIVE SERVER
        'port'       => 465,                           // 465 for 'ssl', 587 for 'tls'
        'encryption' => 'ssl',                         // 'ssl', 'tls' or '' (none)
        'username'   => 'no-reply@technologybrainz.com', // UPDATE ON LIVE SERVER
        'password'   => '',                            // UPDATE ON LIVE SERVER
        'timeout'    => 15,                            // seconds
    ],

    /* ---------------- Careers CV upload ---------------- */

    'cv_max_mb'      => 5,
    'cv_extensions'  => ['pdf', 'doc', 'docx'],

    /* ---------------- Spam protection ---------------- */

    // Most submissions allowed from one visitor (IP address) per hour.
    'rate_limit_per_hour' => 5,

    // Send the visitor a short "we received your message" email.
    // Off by default; turn on once SMTP is set up and tested.
    'send_confirmation' => false,

    /* ---------------- Troubleshooting ---------------- */

    // true shows the real mail error on the form. Keep false on the live site.
    'debug' => false,

    // Optional: errors are written to this file (outside the public folder is best).
    // Leave empty to use the server's PHP error log.
    'log_file' => '',
];
