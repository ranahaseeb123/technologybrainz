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

  /* ---------- Contact form (design prototype: nothing is sent) ---------- */
  function initContactForm() {
    const form = $('[data-contact-form]');
    const success = $('[data-form-view="sent"]');
    if (!form || !success) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      form.hidden = true;
      success.hidden = false;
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

  /* ---------- Start ---------- */
  initMegaMenu();
  initMobileMenu();
  $$('[data-switch]').forEach(initSwitcher);
  initFaq();
  initContactForm();
  initFilter();
  initApplyRole();
})();
