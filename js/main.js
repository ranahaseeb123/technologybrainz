/* ==========================================================================
   Technology Brainz: site interactions (all pages)
   All content is in the HTML. This file only shows, hides and highlights it.
   Edit this file, then run "npm run build" to update main.min.js, which the pages load.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /* ---------- Mega menu: opens on hover (mouse) or from the arrow button ---------- */
  function initMegaMenu() {
    const toggle = $('[data-mega-toggle]');
    const menu = $('[data-mega-panel]');
    if (!toggle || !menu) return;

    const area = $('[data-mega-area]');
    const chevron = $('.chevron', toggle);
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    let openedByHover = false;

    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      chevron.classList.toggle('is-active', open);
      if (!open) openedByHover = false;
    };

    // Hovering the Services link or its arrow opens the menu; the link itself goes to services.html.
    const hoverTarget = toggle.closest('.nav-split') || toggle;
    hoverTarget.addEventListener('mouseenter', () => {
      if (canHover.matches && menu.hidden) {
        setOpen(true);
        openedByHover = true;
      }
    });

    // A click after hovering keeps the menu open; otherwise click toggles it.
    toggle.addEventListener('click', () => {
      if (menu.hidden || openedByHover) {
        setOpen(true);
        openedByHover = false;
      } else {
        setOpen(false);
      }
    });

    if (area) area.addEventListener('mouseleave', () => setOpen(false));

    // Other nav links close it on hover; links inside the menu close it on click.
    $$('[data-mega-close]').forEach((el) => {
      el.addEventListener(menu.contains(el) ? 'click' : 'mouseenter', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Mobile menu ---------- */
  function initMobileMenu() {
    const toggle = $('[data-menu-toggle]');
    const menu = $('[data-mobile-menu]');
    if (!toggle || !menu) return;

    const setOpen = (open) => {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      $('[data-menu-icon="open"]', toggle).hidden = open;
      $('[data-menu-icon="close"]', toggle).hidden = !open;
    };

    toggle.addEventListener('click', () => setOpen(menu.hidden));
    $$('[data-menu-close]').forEach((link) => link.addEventListener('click', () => setOpen(false)));
  }

  /* ---------- Tab switcher ----------
     Used by the hero node map, AI demos, technology stack and testimonials.
     Inside a [data-switch] section:
       [data-switch-tab="n"]    buttons that select item n
       [data-switch-panel="n"]  content shown only for item n
       [data-switch-line="n"]   extra elements highlighted for item n
       [data-switch-prev/next]  optional previous / next buttons */
  function initSwitcher(section) {
    const tabs = $$('[data-switch-tab]', section);
    const panels = $$('[data-switch-panel]', section);
    const lines = $$('[data-switch-line]', section);
    let current = 0;

    const show = (index) => {
      current = (index + tabs.length) % tabs.length;

      tabs.forEach((tab) => {
        const active = Number(tab.dataset.switchTab) === current;
        tab.classList.toggle('is-active', active);
        if (tab.hasAttribute('aria-selected')) tab.setAttribute('aria-selected', String(active));
        if (tab.hasAttribute('aria-pressed')) tab.setAttribute('aria-pressed', String(active));
      });
      panels.forEach((panel) => { panel.hidden = Number(panel.dataset.switchPanel) !== current; });
      lines.forEach((line) => line.classList.toggle('is-active', Number(line.dataset.switchLine) === current));
    };

    tabs.forEach((tab) => tab.addEventListener('click', () => show(Number(tab.dataset.switchTab))));

    const prev = $('[data-switch-prev]', section);
    const next = $('[data-switch-next]', section);
    if (prev) prev.addEventListener('click', () => show(current - 1));
    if (next) next.addEventListener('click', () => show(current + 1));
  }

  /* ---------- FAQ: one answer open at a time ---------- */
  function initFaq() {
    const questions = $$('[data-faq]');

    questions.forEach((question) => {
      question.addEventListener('click', () => {
        const opening = question.getAttribute('aria-expanded') !== 'true';

        questions.forEach((q) => {
          const open = q === question && opening;
          q.setAttribute('aria-expanded', String(open));
          const icon = $('.faq-icon', q);
          if (icon) icon.classList.toggle('is-active', open);
          const answer = document.getElementById(q.getAttribute('aria-controls'));
          if (answer) answer.hidden = !open;
        });
      });
    });
  }

  /* ---------- Contact and careers forms ----------
     Sent in the background to form-handler.php (settings in config.php), which emails
     them to info@technologybrainz.com. On success the form card shows the thank-you
     message; on failure the reason appears above the button and the input is kept. */
  const FORM_ERROR = 'We couldn’t send your message just now. Please try again in a few minutes, or email us directly at info@technologybrainz.com.';
  const FORM_OFFLINE = 'We couldn’t connect to our server. Please check your internet connection and try again.';

  function initContactForm() {
    const form = $('[data-contact-form]');
    const success = $('[data-form-view="sent"]');
    if (!form || !success) return;

    const error = $('[data-form-error]', form);
    const button = $('.form-submit', form);
    const buttonText = button ? button.textContent : '';
    success.setAttribute('tabindex', '-1');

    const showSent = () => {
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
    };
    const showError = (message) => {
      if (!error) return;
      error.textContent = message || FORM_ERROR;
      error.hidden = false;
      error.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    const setBusy = (busy) => {
      if (!button) return;
      button.disabled = busy;
      button.setAttribute('aria-busy', String(busy));
      button.textContent = busy ? 'Sending…' : buttonText;
    };

    // Without JavaScript the handler redirects back here with ?form=sent or ?form=error.
    const status = new URLSearchParams(window.location.search).get('form');
    if (status === 'sent') showSent();
    if (status === 'error') showError();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (error) error.hidden = true;
      setBusy(true);
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'X-Requested-With': 'fetch', Accept: 'application/json' },
      })
        .then((response) => response.json().catch(() => ({ ok: false })))
        .then((result) => {
          if (result.ok) {
            form.reset();
            showSent();
          } else {
            showError(result.message);
          }
        })
        .catch(() => showError(navigator.onLine === false ? FORM_OFFLINE : FORM_ERROR))
        .finally(() => setBusy(false));
    });

    const reset = $('[data-form-reset]');
    if (reset) {
      reset.addEventListener('click', () => {
        success.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ---------- Portfolio filter ----------
     [data-filter="all|ai|..."] buttons show the [data-category] items
     whose space-separated category list contains the chosen value. */
  function initFilter() {
    const buttons = $$('[data-filter]');
    const items = $$('[data-category]');
    if (!buttons.length) return;

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const value = button.dataset.filter;
        buttons.forEach((b) => {
          const active = b === button;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        items.forEach((item) => {
          item.hidden = value !== 'all' && !item.dataset.category.split(' ').includes(value);
        });
      });
    });
  }

  /* ---------- Careers: an "Apply" link preselects its role in the application form ---------- */
  function initApplyRole() {
    const select = $('[data-role-select]');
    if (!select) return;

    $('[data-apply-role]').forEach((link) => {
      link.addEventListener('click', () => { select.value = link.dataset.applyRole; });
    });
  }

  /* ---------- HTML sitemap ----------
     [data-sitemap="sitemap.xml"] is filled from the XML sitemap, so the page never
     needs editing: each <loc> URL becomes a relative clean URL (about, services/ai/),
     grouped by folder (main pages, each service group, portfolio, blog). */
  const SITEMAP_GROUPS = {
    main: 'Main pages',
    'services/ai': 'AI development and automation',
    'services/software': 'Custom software and full-stack',
    'services/cms': 'WordPress and CMS',
    'services/seo': 'SEO services',
    'services/design': 'UI/UX and graphic design',
    portfolio: 'Portfolio case studies',
    blog: 'Blog articles',
  };
  const SITEMAP_WORDS = {
    ai: 'AI', seo: 'SEO', cms: 'CMS', saas: 'SaaS', php: 'PHP', faq: 'FAQ', api: 'API', n8n: 'n8n',
    wordpress: 'WordPress', woocommerce: 'WooCommerce', laravel: 'Laravel', react: 'React', ecommerce: 'e-commerce',
  };

  // "services/design/ui-ux-design" -> "UI/UX design", "blog/" -> "Blog", "services/ai/" -> "Overview"
  function sitemapName(path) {
    const segments = path.split('/').filter(Boolean);
    if (!segments.length) return 'Home';
    if (path.endsWith('/') && segments.length > 1) return 'Overview';
    const words = segments.pop().replace(/\.html$/, '').split('-').map((w) => SITEMAP_WORDS[w] || w);
    const name = words.join(' ').replace('ui ux', 'UI/UX');
    return /^n8n/.test(name) ? name : name.charAt(0).toUpperCase() + name.slice(1);
  }

  function initSitemap() {
    const root = $('[data-sitemap]');
    if (!root) return;
    const status = $('.sitemap-status', root);

    fetch(root.dataset.sitemap, { cache: "no-cache" }) // always check for a newer sitemap.xml
      .then((response) => {
        if (!response.ok) throw new Error(response.status);
        return response.text();
      })
      .then((xml) => {
        const doc = new DOMParser().parseFromString(xml, 'application/xml');
        const groups = new Map(Object.keys(SITEMAP_GROUPS).map((key) => [key, []]));
        let total = 0;

        Array.from(doc.getElementsByTagName('loc')).forEach((loc) => {
          // https://technologybrainz.com/services/ai/ -> services/ai/ (relative, so it works on any host)
          const path = new URL(loc.textContent.trim()).pathname.replace(/^\//, '');
          const segments = path.split('/').filter(Boolean);
          const key = segments.length <= 1 ? 'main' : segments.slice(0, segments[0] === 'services' ? 2 : 1).join('/');
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(path);
          total += 1;
        });

        root.textContent = '';
        groups.forEach((paths, key) => {
          if (!paths.length) return;
          const group = document.createElement('div');
          group.className = 'sitemap-group';
          const title = document.createElement('h2');
          title.className = 'sitemap-title';
          title.textContent = SITEMAP_GROUPS[key] || sitemapName(key);
          const count = document.createElement('span');
          count.className = 'sitemap-count';
          count.textContent = paths.length;
          title.append(count);
          const list = document.createElement('ul');
          list.className = 'sitemap-list';
          paths.forEach((path) => {
            const item = document.createElement('li');
            const link = document.createElement('a');
            link.className = 'sitemap-link';
            link.href = path || './';
            link.textContent = sitemapName(path);
            item.append(link);
            list.append(item);
          });
          group.append(title, list);
          root.append(group);
        });

        const pill = $('[data-sitemap-total]');
        if (pill) pill.textContent = total + ' pages';
      })
      .catch(() => {
        if (status) status.textContent = 'The page list could not be loaded. Please try again later.';
      });
  }

  /* ---------- Start ---------- */
  initMegaMenu();
  initMobileMenu();
  $$('[data-switch]').forEach(initSwitcher);
  initFaq();
  initContactForm();
  initFilter();
  initApplyRole();
  initSitemap();
})();
