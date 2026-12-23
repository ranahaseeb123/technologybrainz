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

## Forms (contact, home page and careers)

The forms are sent by `form-handler.php` to the address in `config.php` (info@technologybrainz.com).
The careers form attaches the CV (PDF or Word, up to 5 MB). The success and error messages appear
inside the form card; there is no separate thank-you page.

On the live server (PHP 7.4 or newer):

1. Open `config.php` and fill in the SMTP details (host, port, encryption, username, password)
   from your hosting or email provider. Keep `mail_from` on your own domain.
2. Do not commit the real SMTP password to a public repository; edit `config.php` on the server.
3. Send a test message from the contact page and the careers page. If it fails, set
   `'debug' => true` briefly to see the reason on the form, then set it back to `false`.

`.htaccess` serves the clean URLs on Apache/cPanel (`/about` loads `about.html`) and blocks
public access to `config.php` and `includes/`. The forms do not work on GitHub Pages, which cannot run PHP.
