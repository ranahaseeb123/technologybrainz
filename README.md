# Technology Brainz website

Static website for [technologybrainz.com](https://technologybrainz.com/). Plain HTML, CSS and JavaScript, no framework.

## File structure

```
index.html, about.html, services.html, ...   Main pages
services/<group>/index.html                   Service group pages (ai, software, cms, seo, design)
services/<group>/<service>.html               Single service pages
portfolio/<project>.html                      Portfolio case studies
blog/<article>.html                           Blog articles
css/                                          Stylesheets (see below)
js/main.js                                    Site interactions (menus, tabs, FAQ, filters)
fonts/                                        Self-hosted web fonts (woff2)
images/                                       Logo, favicons, photos (.webp) and social preview images (images/og)
sitemap.xml, robots.txt                       For search engines
```

## CSS

| File | What it holds |
| --- | --- |
| `variables.css` | Design tokens: every colour, font and gradient. Change a value here and it updates everywhere. |
| `fonts.css` | `@font-face` rules for the self-hosted fonts. |
| `style.css` | Base and component styles (buttons, cards, tabs, animations), in `@layer base`. |
| `sections.css` | Header, footer, mega menu and home page sections. |
| `pages.css` | Inner page components (services, portfolio, case studies, blog, careers, FAQ, contact). |
| `responsive.css` | Phone and tablet adjustments. |

Pages do not load these files directly. Every page loads one minified bundle, `css/site.min.css`, built from `css/site.css` (which imports the files above in order). One shared file means the browser downloads it once and reuses it on every page. Pages also load `js/main.min.js`, built from `js/main.js`.

## After editing CSS or JS

Rebuild the minified files, then commit both the source and the `.min` files:

```
npm install      # first time only
npm run build
```

## Images

Photos are WebP. The `.jpg` copies that remain are used only for social sharing previews (`og:image`) and structured data.

## Forms, database and admin panel

The home page, contact page and careers forms post to `form-handler.php`, which:
1. saves the submission (and the CV, for applications) in the MySQL database,
2. emails it to the address in `config.php` (info@technologybrainz.com) with the CV attached
   and a link to the submission in the admin panel.

A submission counts as received if either step works, so nothing is lost when one of them fails.
The success and error messages appear inside the form card.

Files: `config.php` (all settings), `form-handler.php`, `includes/` (mailer, database, migrations,
admin helpers) and `admin/` (the panel at yourdomain.com/admin/).

### Setting up on the live server (PHP 7.4+ and MySQL/MariaDB)

1. **Database:** in cPanel > MySQL Databases, create a database and a user, and give the user
   ALL PRIVILEGES on it. Put the names and password in the `db` section of `config.php`.
   You never create tables by hand: the migration system creates and updates them on the
   first request (see `includes/migrations/README.md`).
2. **Email:** fill in the `smtp` section (host, port, encryption, username, password) from your
   email provider. Keep `mail_from` on your own domain.
3. **Admin login:** set `admin.username` and `admin.password`. For a safer password, store a hash:
   `php -r "echo password_hash('your-password', PASSWORD_DEFAULT);"`
4. **Time zone:** set `timezone` (default Asia/Karachi).
5. Send a test from the contact and careers pages, then check yourdomain.com/admin/.
   If something fails, set `'debug' => true` briefly to see the reason, then back to `false`.

**Do not commit real passwords to the public GitHub repository**: edit `config.php` on the server.

**Large CVs:** CVs are stored in the database, which limits the size of one query
(`max_allowed_packet`, usually 16 MB or more on hosting). If a CV is larger than the limit, it is
still emailed and the admin panel says why it wasn't stored.

The admin panel: summary cards, search and filters, read/unread, CV download, reply by email,
delete (with the CV), CSV export, sign-in lockout after 5 wrong passwords in 15 minutes, and
automatic sign-out after 2 hours of inactivity.

`.htaccess` serves the clean URLs on Apache/cPanel and blocks public access to `config.php`
and `includes/`. The forms and admin panel do not work on GitHub Pages, which cannot run PHP.
