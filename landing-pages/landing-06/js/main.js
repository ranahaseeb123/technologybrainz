/* =========================================================
   Landing 06 — Digital Futures
   GSAP 3.13 + ScrollTrigger + ScrollSmoother + SplitText

   Smoothness rules followed throughout:
   - Only transform and opacity are animated during scroll.
   - ScrollSmoother runs on mouse/trackpad devices only;
     touch devices keep native momentum scrolling.
   - Endless loops pause while their section is off-screen.
   - Marquees run on a single gsap.ticker callback.
   ========================================================= */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const header = $('.site-header');

  /* ---------------------------------------------------------
     1. Static builders (no GSAP needed)
     --------------------------------------------------------- */

  // Builds the CSS 3D globes from rings: meridians + latitudes + satellites.
  function buildGlobes() {
    $$('.globe').forEach(globe => {
      const meridians = Number(globe.dataset.rings) || 8;
      const tilt = document.createElement('div');
      const spin = document.createElement('div');
      tilt.className = 'globe-tilt';
      spin.className = 'globe-spin';
      for (let i = 0; i < meridians; i++) {
        const ring = document.createElement('i');
        ring.className = 'ring';
        ring.style.transform = `rotateY(${(180 / meridians) * i}deg)`;
        spin.append(ring);
      }
      [-60, -30, 0, 30, 60].forEach(latitude => {
        const rad = latitude * Math.PI / 180;
        const ring = document.createElement('i');
        ring.className = 'ring lat';
        ring.style.transform =
          `translateY(calc(var(--size) * ${(-0.5 * Math.sin(rad)).toFixed(4)})) rotateX(90deg) scale(${Math.cos(rad).toFixed(4)})`;
        spin.append(ring);
      });
      // Satellites orbit on their own tilted planes.
      [[70, 0.64], [-50, 0.58]].forEach(([angle, radius], index) => {
        const plane = document.createElement('div');
        const orbit = document.createElement('div');
        const sat = document.createElement('b');
        plane.className = 'sat-plane';
        plane.style.transform = `rotateZ(${angle}deg) rotateX(${index ? 74 : 66}deg)`;
        orbit.className = 'sat-orbit';
        sat.className = 'sat';
        sat.style.transform = `translateX(calc(var(--size) * ${radius}))`;
        orbit.append(sat);
        plane.append(orbit);
        tilt.append(plane);
      });
      tilt.prepend(spin);
      globe.append(tilt);
    });
  }

  // Dial tick marks for the process section.
  function buildDialTicks() {
    const svg = $('.dial-ticks');
    if (!svg) return;
    const ns = 'http://www.w3.org/2000/svg';
    for (let i = 0; i < 72; i++) {
      const major = i % 6 === 0;
      const angle = (i / 72) * Math.PI * 2;
      const inner = major ? 172 : 180;
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', (200 + Math.cos(angle) * inner).toFixed(2));
      line.setAttribute('y1', (200 + Math.sin(angle) * inner).toFixed(2));
      line.setAttribute('x2', (200 + Math.cos(angle) * 194).toFixed(2));
      line.setAttribute('y2', (200 + Math.sin(angle) * 194).toFixed(2));
      if (major) line.setAttribute('class', 'major');
      svg.append(line);
    }
  }

  /* ---------------------------------------------------------
     2. Navigation (works with or without GSAP)
     --------------------------------------------------------- */
  let smoother = null;            // set when ScrollSmoother is active
  let menuTimeline = null;        // set when GSAP is available

  function initDropdown() {
    const wrap = $('.has-drop');
    const toggle = $('.drop-toggle');
    const set = open => {
      wrap.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => set(!wrap.classList.contains('open')));
    if (matchMedia('(hover: hover)').matches) {
      wrap.addEventListener('mouseenter', () => set(true));
      wrap.addEventListener('mouseleave', () => set(false));
    }
    document.addEventListener('click', event => { if (!wrap.contains(event.target)) set(false); });
    wrap.addEventListener('focusout', event => { if (!wrap.contains(event.relatedTarget)) set(false); });
    wrap.addEventListener('keydown', event => {
      if (event.key === 'Escape') { set(false); toggle.focus(); }
    });
    $$('a', wrap).forEach(link => link.addEventListener('click', () => set(false)));
  }

  function initMobileMenu() {
    const burger = $('.burger');
    const panel = $('#mobile-menu');
    const isOpen = () => burger.getAttribute('aria-expanded') === 'true';

    function setMenu(open) {
      if (open === isOpen()) return;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      root.classList.toggle('menu-open', open);
      if (smoother) smoother.paused(open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        panel.hidden = false;
        if (menuTimeline) menuTimeline.timeScale(1).play(0);
        $('a', panel).focus({preventScroll: true});
      } else if (menuTimeline) {
        menuTimeline.timeScale(1.6).reverse();
      } else {
        panel.hidden = true;
      }
    }
    burger.addEventListener('click', () => setMenu(!isOpen()));
    panel.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && isOpen()) { setMenu(false); burger.focus(); }
    });
    matchMedia('(min-width: 981px)').addEventListener('change', () => setMenu(false));
    return setMenu;
  }

  // Smooth anchor navigation for every in-page link.
  function initAnchors() {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey) return;
      const hash = link.getAttribute('href');
      const target = hash === '#home' ? $('#home') : $(hash);
      if (!target) return;
      event.preventDefault();
      scrollToTarget(target);
      history.replaceState(null, '', hash);
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({preventScroll: true});
    });
  }

  function scrollToTarget(target) {
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (smoother) {
      smoother.scrollTo(target === $('#home') ? 0 : target, !instant, 'top top');
      return;
    }
    const top = target === $('#home') ? 0 : target.getBoundingClientRect().top + scrollY;
    window.scrollTo({top, behavior: instant ? 'auto' : 'smooth'});
  }

  // Highlights the nav link of the section in view (no GSAP needed).
  function initActiveNav() {
    const links = $$('.nav > a');
    const owner = {home: '#home', about: '#about', services: '#services', craft: '#services', work: '#work',
      process: '#process', why: '#process', automation: '#services', faq: '#contact', contact: '#contact'};
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const hash = owner[entry.target.id];
        links.forEach(link => {
          if (link.hash === hash) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin: '-45% 0px -50% 0px'});
    $$('main > section[id]').forEach(section => observer.observe(section));
  }

  /* ---------------------------------------------------------
     3. Project viewer dialog
     --------------------------------------------------------- */
  function initViewer() {
    const dialog = $('.viewer');
    const image = $('.viewer-img', dialog);
    const projects = $$('.project');
    let active = 0;

    function show(index) {
      active = (index + projects.length) % projects.length;
      const project = projects[active];
      const source = $('img', project);
      image.src = source.currentSrc || source.src;
      image.alt = source.alt;
      $('.viewer-cat', dialog).textContent = $('.project-cat', project).textContent;
      $('.viewer-title', dialog).textContent = $('.project-title', project).textContent;
      if (!dialog.open) {
        dialog.showModal();
        if (smoother) smoother.paused(true);
        if (window.gsap) gsap.fromTo(dialog, {opacity: 0, y: 30, scale: .97}, {opacity: 1, y: 0, scale: 1, duration: .5, ease: 'power3.out'});
      } else if (window.gsap) {
        gsap.fromTo(image, {opacity: .2}, {opacity: 1, duration: .4});
      }
    }
    projects.forEach((project, index) => project.addEventListener('click', () => show(index)));
    $('.viewer-prev', dialog).addEventListener('click', () => show(active - 1));
    $('.viewer-next', dialog).addEventListener('click', () => show(active + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') show(active - 1);
      if (event.key === 'ArrowRight') show(active + 1);
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { if (smoother) smoother.paused(false); });
  }

  /* ---------------------------------------------------------
     Run the static parts first
     --------------------------------------------------------- */
  buildGlobes();
  buildDialTicks();
  initDropdown();
  const setMenu = initMobileMenu();
  initAnchors();
  initActiveNav();
  initViewer();

  // Header state without GSAP (GSAP version below adds hide-on-scroll).
  const raise = () => header.classList.toggle('is-raised', scrollY > 20);

  if (!window.gsap || !window.ScrollTrigger) {
    root.classList.remove('has-motion');
    window.addEventListener('scroll', raise, {passive: true});
    raise();
    return;
  }

  /* ---------------------------------------------------------
     4. GSAP setup
     --------------------------------------------------------- */
  const hasSmoother = typeof window.ScrollSmoother !== 'undefined';
  const hasSplit = typeof window.SplitText !== 'undefined';
  gsap.registerPlugin(...[ScrollTrigger, hasSmoother && ScrollSmoother, hasSplit && SplitText].filter(Boolean));
  ScrollTrigger.config({ignoreMobileResize: true});
  gsap.defaults({ease: 'power3.out', duration: 1});

  const mm = gsap.matchMedia();
  const MOTION = '(prefers-reduced-motion: no-preference)';
  const FINE = '(hover: hover) and (pointer: fine)';
  const scrub = () => (smoother ? true : 0.6);

  // Mobile menu animation (clip reveal + staggered links).
  const panel = $('#mobile-menu');
  menuTimeline = gsap.timeline({
    paused: true,
    defaults: {ease: 'expo.out'},
    onReverseComplete: () => { panel.hidden = true; }
  })
    .fromTo(panel, {clipPath: 'circle(0% at calc(100% - 46px) 36px)'},
      {clipPath: 'circle(150% at calc(100% - 46px) 36px)', duration: .9, ease: 'power3.inOut'})
    .from($$('.mm-main a', panel), {yPercent: 110, opacity: 0, stagger: .06, duration: .8}, .3)
    .from($$('.mm-services li, .mm-contact a', panel), {y: 20, opacity: 0, stagger: .03, duration: .6}, .5);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) menuTimeline.duration(.01);

  /* Utility: pause endless tweens while their section is off-screen. */
  function whileVisible(trigger, tweens) {
    tweens.forEach(tween => tween.pause());
    ScrollTrigger.create({
      trigger, start: 'top bottom', end: 'bottom top',
      onToggle: self => tweens.forEach(tween => tween.paused(!self.isActive))
    });
    return tweens;
  }

  /* Utility: split headings into masked lines that rise on enter. */
  function revealLines(element, extra = {}) {
    if (!hasSplit) {
      return gsap.from(element, {y: 40, opacity: 0, scrollTrigger: {trigger: element, start: 'top 85%', once: true}, ...extra});
    }
    SplitText.create(element, {
      type: 'lines', mask: 'lines', autoSplit: true, linesClass: 'split-line',
      onSplit: self => gsap.from(self.lines, {
        yPercent: 105, duration: 1.1, stagger: .1, ease: 'power4.out',
        scrollTrigger: {trigger: element, start: 'top 86%', once: true}, ...extra
      })
    });
  }

  /* ---------------------------------------------------------
     5. Smooth scrolling (mouse / trackpad devices only)
     --------------------------------------------------------- */
  function setupSmoother() {
    if (!hasSmoother) return;
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.1,
      effects: false,
      smoothTouch: false,
      normalizeScroll: false
    });
    return () => { smoother && smoother.kill(); smoother = null; };
  }

  /* ---------------------------------------------------------
     6. Header: raised background, hide on scroll down, progress
     --------------------------------------------------------- */
  function setupHeader() {
    const progress = gsap.quickSetter('.progress span', 'scaleX');
    let hidden = false;
    const trigger = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate(self) {
        const y = self.scroll();
        progress(self.progress);
        header.classList.toggle('is-raised', y > 20);
        const shouldHide = self.direction === 1 && y > innerHeight * .8 && !root.classList.contains('menu-open');
        if (shouldHide !== hidden) {
          hidden = shouldHide;
          header.classList.toggle('is-hidden', hidden);
        }
      }
    });
    const reveal = () => header.classList.remove('is-hidden');
    header.addEventListener('focusin', reveal);
    return () => { trigger.kill(); header.removeEventListener('focusin', reveal); };
  }

  /* ---------------------------------------------------------
     7. Intro loader + hero entrance
     --------------------------------------------------------- */
  function heroIntro() {
    const tl = gsap.timeline({defaults: {ease: 'expo.out'}});
    let chars = $$('.hero-title .line');
    if (hasSplit) chars = SplitText.create('.hero-title .line', {type: 'words,chars', charsClass: 'char'}).chars;
    tl.from(chars, {yPercent: 120, rotate: 6, duration: 1.3, stagger: .022})
      .from('.hero .eyebrow', {y: 20, opacity: 0, duration: .9}, .15)
      .from('.hero-lead', {y: 30, opacity: 0, duration: 1}, .55)
      .from('.hero-actions > *', {y: 26, opacity: 0, stagger: .1, duration: .9}, .7)
      .from('.hero .scene3d', {scale: .2, opacity: 0, duration: 1.8}, .1)
      .from('.hero .globe', {rotationY: -280, duration: 2.4, ease: 'power4.out'}, .1)
      .from('.hero-orbit', {scale: .6, rotation: -90, opacity: 0, duration: 1.8}, .25)
      .from('.chip', {scale: 0, opacity: 0, stagger: .12, duration: 1.1, ease: 'back.out(2)'}, .8)
      .from('.grid-lines', {opacity: 0, scale: 1.15, duration: 2}, 0)
      .from('.hero-foot > *', {opacity: 0, y: 14, stagger: .1, duration: .8}, 1.1);
    return tl;
  }

  function runLoader(onDone) {
    const loader = $('.loader');
    const counter = $('.loader-count span');
    const lock = () => { root.style.overflow = 'hidden'; smoother && smoother.paused(true); };
    const unlock = () => { root.style.overflow = ''; smoother && smoother.paused(false); };
    const skip = scrollY > 60 || location.hash.length > 1;

    if (skip) {
      gsap.to(loader, {opacity: 0, duration: .3, onComplete: () => loader.remove()});
      onDone(true);
      return;
    }
    lock();
    const count = {value: 0};
    const fonts = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1600))]);
    const bar = gsap.timeline()
      .to('.loader-bar span', {scaleX: 1, duration: 1.1, ease: 'power2.inOut'}, 0)
      .to(count, {value: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { counter.textContent = Math.round(count.value); }}, 0)
      .from('.loader-inner', {opacity: 0, y: 16, duration: .5}, 0);

    Promise.all([fonts, bar.then()]).then(() => {
      gsap.timeline({onComplete: () => { loader.remove(); unlock(); }})
        .to('.loader-inner', {opacity: 0, y: -24, duration: .4, ease: 'power2.in'})
        .to(loader, {yPercent: -100, duration: .95, ease: 'expo.inOut'}, .15)
        .add(() => onDone(false), .55);
    });
  }

  /* ---------------------------------------------------------
     8. Section animations
     --------------------------------------------------------- */
  function heroScroll() {
    const tl = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: scrub()}
    });
    tl.to('.hero-copy', {yPercent: -22, opacity: .15}, 0)
      .to('.hero-visual', {scale: .78, yPercent: 18}, 0)
      .to('.chip-1', {yPercent: -420}, 0).to('.chip-2', {yPercent: -220}, 0)
      .to('.chip-3', {yPercent: -560}, 0).to('.chip-4', {yPercent: -320}, 0)
      .to('.glow-a', {yPercent: 30}, 0)
      .to('.grid-lines', {yPercent: 12}, 0);

    // Ambient 360° motion, paused off-screen.
    whileVisible('.hero', [
      gsap.to('.hero .globe-spin', {rotationY: '+=360', duration: 22, ease: 'none', repeat: -1}),
      gsap.to('.hero .sat-orbit', {rotationY: 360, duration: 9, ease: 'none', repeat: -1}),
      gsap.to('.hero .ring-text', {rotation: 360, duration: 48, ease: 'none', repeat: -1}),
      gsap.to('.hero .orbit-path', {rotation: 360, duration: 18, ease: 'none', repeat: -1}),
      gsap.to('.hero .orbit-path-2', {rotation: -360, duration: 26, ease: 'none', repeat: -1}),
      ...$$('.chip').map((chip, i) => gsap.to(chip, {y: i % 2 ? 12 : -12, duration: 2.6 + i * .4, ease: 'sine.inOut', repeat: -1, yoyo: true}))
    ]);
  }

  // One ticker drives every marquee; speed follows scroll velocity.
  function marquees() {
    const items = [];
    let velocity = 0;
    let direction = 1;

    $$('.marquee').forEach(marquee => {
      const track = $('.marquee-track', marquee);
      const first = track.firstElementChild;
      const copies = Math.max(2, Math.ceil((Math.max(innerWidth, screen.width) * 2) / first.offsetWidth) + 1);
      for (let i = 1; i < copies; i++) track.append(first.cloneNode(true));
      items.push({el: track, axis: 'x', size: () => first.offsetWidth, dir: Number(marquee.dataset.direction) || 1,
        speed: marquee.classList.contains('marquee-solid') ? 70 : 55, pos: 0, active: false, trigger: marquee,
        skew: marquee.classList.contains('marquee-outline') ? gsap.quickTo(track, 'skewX', {duration: .5, ease: 'power3'}) : null});
    });

    $$('.col').forEach(col => {
      const track = $('.col-track', col);
      const set = track.firstElementChild;
      track.append(set.cloneNode(true));
      items.push({el: track, axis: 'y', size: () => set.offsetHeight, dir: Number(col.dataset.direction) || 1,
        speed: 38, pos: 0, active: false, trigger: col.closest('.craft')});
    });

    items.forEach(item => {
      item.set = gsap.quickSetter(item.el, item.axis, 'px');
      ScrollTrigger.create({trigger: item.trigger, start: 'top bottom', end: 'bottom top',
        onToggle: self => { item.active = self.isActive; }});
    });

    const velocityTrigger = ScrollTrigger.create({
      start: 0, end: 'max',
      onUpdate: self => { velocity = self.getVelocity(); direction = self.direction; }
    });

    let boost = 1;
    let dirSmooth = 1;
    const tick = (time, deltaTime) => {
      const dt = Math.min(deltaTime, 50) / 1000;
      const targetBoost = 1 + Math.min(Math.abs(velocity) / 450, 5);
      boost += (targetBoost - boost) * Math.min(1, dt * 6);
      dirSmooth += (direction - dirSmooth) * Math.min(1, dt * 4);
      velocity *= Math.pow(0.05, dt); // velocity eases back to rest
      items.forEach(item => {
        if (!item.active) return;
        const size = item.size();
        if (!size) return;
        item.pos -= item.speed * item.dir * dirSmooth * boost * dt;
        item.pos = gsap.utils.wrap(-size, 0, item.pos);
        item.set(item.pos);
        if (item.skew) item.skew(gsap.utils.clamp(-8, 8, velocity / -320));
      });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      velocityTrigger.kill();
      $$('.marquee-track, .col-track').forEach(track => {
        [...track.children].slice(1).forEach(copy => copy.remove());
        gsap.set(track, {clearProps: 'all'});
      });
    };
  }

  function aboutSection() {
    // Words fill from dim to bright while scrolling.
    const heading = $('.fill-words');
    let words = [heading];
    if (hasSplit) words = SplitText.create(heading, {type: 'words', wordsClass: 'word'}).words;
    gsap.fromTo(words, {opacity: .14}, {
      opacity: 1, stagger: .1, ease: 'none',
      scrollTrigger: {trigger: heading, start: 'top 82%', end: 'bottom 48%', scrub: scrub()}
    });

    // 360° cube: idle spin + scroll-driven full rotation.
    gsap.set('.cube', {rotationX: -22, rotationY: 32});
    const idle = gsap.to('.cube', {rotationY: '+=360', duration: 28, ease: 'none', repeat: -1});
    whileVisible('.about', [idle, gsap.to('.ring-cube', {rotation: -360, duration: 40, ease: 'none', repeat: -1})]);
    gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: scrub()}
    })
      .fromTo('.cube-spin', {rotationY: -180, rotationX: 25}, {rotationY: 180, rotationX: -25}, 0)
      .fromTo('.cube-stage', {yPercent: 12}, {yPercent: -12}, 0)
      .fromTo('.cube-shadow', {scaleX: .7, opacity: .5}, {scaleX: 1.15, opacity: 1}, 0);
    gsap.from('.cube-stage', {scale: .6, opacity: 0, duration: 1.4, ease: 'expo.out',
      scrollTrigger: {trigger: '.cube-stage', start: 'top 85%', once: true}});
  }

  // Pinned stack: each card slides over the previous one.
  function servicesStack() {
    const stack = $('.stack');
    const cards = $$('.svc', stack);
    stack.classList.add('is-stacked');
    gsap.set(cards, {zIndex: (i) => i + 1});
    const below = () => innerHeight * .5 + stack.offsetHeight * .5 + 40;
    gsap.set(cards.slice(1), {y: below, rotationX: -8, transformPerspective: 1400});

    const tl = gsap.timeline({
      defaults: {ease: 'none', duration: 1},
      scrollTrigger: {
        trigger: '.stack-stage', start: 'center 52%', end: () => '+=' + innerHeight * (cards.length - 1) * .9,
        pin: true, scrub: scrub(), anticipatePin: 1, invalidateOnRefresh: true
      }
    });
    cards.forEach((card, i) => {
      if (!i) return;
      const previous = cards[i - 1];
      tl.fromTo(card, {y: below, rotationX: -8}, {y: 0, rotationX: 0}, i - 1)
        .to(previous, {scale: .9, yPercent: -5}, i - 1)
        .to($('.svc-shade', previous), {opacity: .55}, i - 1)
        .fromTo($('.svc-media img', card), {scale: 1.35}, {scale: 1}, i - 1);
    });
    tl.to({}, {duration: .25}); // short hold on the last card

    // Cards' content reveal before pinning starts.
    gsap.from($$('.svc-body > *', cards[0]), {y: 40, opacity: 0, stagger: .08, duration: .9,
      scrollTrigger: {trigger: stack, start: 'top 75%', once: true}});

    return () => {
      stack.classList.remove('is-stacked');
      gsap.set(cards, {clearProps: 'all'});
    };
  }

  function craftSection() {
    gsap.fromTo('.columns-tilt', {yPercent: 8}, {yPercent: -8, ease: 'none',
      scrollTrigger: {trigger: '.craft', start: 'top bottom', end: 'bottom top', scrub: scrub()}});
    gsap.from('.columns', {opacity: 0, scale: .92, duration: 1.4, ease: 'expo.out',
      scrollTrigger: {trigger: '.columns', start: 'top 80%', once: true}});
    gsap.from('.craft-list li', {x: -30, opacity: 0, stagger: .07, duration: .8,
      scrollTrigger: {trigger: '.craft-list', start: 'top 85%', once: true}});
  }

  // Pinned horizontal portfolio driven by vertical scroll.
  function workSlider() {
    const work = $('.work');
    const track = $('.work-track');
    const projects = $$('.project');
    const counter = $('.work-count .current');
    const bar = gsap.quickSetter('.work-progress span', 'scaleX');
    work.classList.add('is-pinned');
    track.scrollLeft = 0;

    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    let current = 0;
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: work, start: 'top top', end: () => '+=' + distance(),
        pin: true, scrub: scrub(), anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate(self) {
          bar(self.progress);
          const index = Math.min(projects.length - 1, Math.round(self.progress * (projects.length - .2)));
          if (index !== current) {
            current = index;
            counter.textContent = String(index + 1).padStart(2, '0');
          }
        }
      }
    });

    // Per-card depth: images glide inside their frames, cards turn in 3D.
    projects.forEach(project => {
      const frame = $('.project-frame', project);
      gsap.fromTo($('img', frame), {xPercent: -6}, {xPercent: 6, ease: 'none',
        scrollTrigger: {trigger: project, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true}});
      gsap.fromTo(frame, {rotationY: -16, scale: .9, transformPerspective: 1200}, {rotationY: 0, scale: 1, ease: 'none',
        scrollTrigger: {trigger: project, containerAnimation: tween, start: 'left right', end: 'center 55%', scrub: true}});
    });
    gsap.fromTo('.work-end-circle', {rotation: -180, scale: .5}, {rotation: 0, scale: 1, ease: 'none',
      scrollTrigger: {trigger: '.work-end', containerAnimation: tween, start: 'left right', end: 'left 80%', scrub: true}});
    gsap.to('.hint span', {x: 10, duration: .8, ease: 'sine.inOut', repeat: -1, yoyo: true});

    // Keyboard users: bring a focused card into view.
    const onFocus = event => {
      const card = event.target.closest('.project, .work-end');
      if (!card || !event.target.matches(':focus-visible')) return;
      const st = tween.scrollTrigger;
      const offset = gsap.utils.clamp(0, distance(), card.offsetLeft - (innerWidth - card.offsetWidth) / 2);
      if (smoother) smoother.scrollTo(st.start + offset, false);
      else window.scrollTo({top: st.start + offset, behavior: 'auto'});
    };
    track.addEventListener('focusin', onFocus);
    return () => {
      work.classList.remove('is-pinned');
      track.removeEventListener('focusin', onFocus);
      gsap.set(track, {clearProps: 'transform'});
    };
  }

  // Desktop: pinned dial that turns 360° as the steps change.
  function processPinned() {
    const process = $('.process');
    const steps = $$('.step');
    const dots = $$('.step-dots i');
    const nums = $$('.dial-num span');
    process.classList.add('is-pinned');
    gsap.set(steps.slice(1), {autoAlpha: 0, y: 50});
    const setDot = index => dots.forEach((dot, i) => dot.classList.toggle('on', i === index));
    setDot(0);

    const tl = gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {
        trigger: process, start: 'top top', end: () => '+=' + innerHeight * 2.2,
        pin: true, scrub: scrub(), anticipatePin: 1, invalidateOnRefresh: true,
        onUpdate: self => setDot(Math.min(2, Math.floor(self.progress * 3.05)))
      }
    });
    tl.to('.dial-ticks', {rotation: -360, duration: 3}, 0)
      .to('.dial-text', {rotation: 360, duration: 3}, 0)
      .fromTo('.dial', {scale: .92}, {scale: 1, duration: 1.5}, 0);
    [1, 2].forEach(i => {
      const at = i - .3;
      tl.to(steps[i - 1], {autoAlpha: 0, y: -50, duration: .3, ease: 'power2.in'}, at)
        .to(steps[i], {autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out'}, at + .3)
        .to(nums, {yPercent: -100 * i, duration: .5, ease: 'power3.inOut'}, at + .05);
    });
    return () => {
      process.classList.remove('is-pinned');
      gsap.set([...steps, ...nums], {clearProps: 'all'});
    };
  }

  // Mobile & tablet: no pin, the dial turns while passing and tracks the step in view.
  function processFlow() {
    const nums = $$('.dial-num span');
    gsap.to('.dial-ticks', {rotation: -360, ease: 'none',
      scrollTrigger: {trigger: '.process', start: 'top bottom', end: 'bottom top', scrub: scrub()}});
    gsap.to('.dial-text', {rotation: 360, ease: 'none',
      scrollTrigger: {trigger: '.process', start: 'top bottom', end: 'bottom top', scrub: scrub()}});
    $$('.step').forEach((step, i) => {
      gsap.from(step, {y: 50, opacity: 0, duration: .9, scrollTrigger: {trigger: step, start: 'top 88%', once: true}});
      ScrollTrigger.create({trigger: step, start: 'top 60%', end: 'bottom 60%',
        onToggle: self => self.isActive && gsap.to(nums, {yPercent: -100 * i, duration: .6, ease: 'power3.inOut', overwrite: true})});
    });
  }

  function whySection() {
    const cards = $$('.why-card');
    gsap.from(cards, {
      rotationX: -40, y: 90, opacity: 0, transformOrigin: '50% 100%', stagger: .12, duration: 1.2, ease: 'power4.out',
      scrollTrigger: {trigger: '.why-grid', start: 'top 82%', once: true}
    });
    gsap.from('.why-icon svg', {rotation: -360, scale: 0, stagger: .12, duration: 1.4, ease: 'expo.out',
      scrollTrigger: {trigger: '.why-grid', start: 'top 82%', once: true}});

    // Counters (published structural facts only).
    const counts = $$('.facts .count');
    counts.forEach(el => { el.textContent = '0'; });
    ScrollTrigger.create({
      trigger: '.facts', start: 'top 85%', once: true,
      onEnter: () => counts.forEach((el, i) => {
        const value = {n: 0};
        gsap.to(value, {n: Number(el.dataset.to), duration: 1.8, delay: i * .12, ease: 'power2.out',
          onUpdate: () => { el.textContent = Math.round(value.n); }});
      })
    });
    gsap.from('.facts > div', {y: 40, opacity: 0, stagger: .1, duration: .9,
      scrollTrigger: {trigger: '.facts', start: 'top 85%', once: true}});
  }

  function aiSection() {
    whileVisible('.ai', [
      gsap.to('.ai-ring', {rotation: 360, duration: 26, ease: 'none', repeat: -1}),
      gsap.to('.ai-ring-2', {rotation: -360, duration: 18, ease: 'none', repeat: -1})
    ]);
    gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '.ai', start: 'top bottom', end: 'center center', scrub: scrub()}
    })
      .fromTo('.ai-media', {scale: .55, rotation: -25}, {scale: 1, rotation: 0}, 0)
      .fromTo('.ai-media img', {scale: 1.6}, {scale: 1.15}, 0);
  }

  function statement() {
    gsap.timeline({
      defaults: {ease: 'none'},
      scrollTrigger: {trigger: '.statement', start: 'top bottom', end: 'bottom top', scrub: scrub(), invalidateOnRefresh: true}
    })
      .fromTo('.row-1', {x: () => innerWidth * .05}, {x: () => -innerWidth * .45}, 0)
      .fromTo('.row-2', {x: () => -innerWidth * .15}, {x: () => innerWidth * .3}, 0);
  }

  // Smooth FAQ open/close with GSAP height animation.
  function faq() {
    $$('.faq-list details').forEach(details => {
      const summary = $('summary', details);
      const answer = $('.faq-a', details);
      summary.addEventListener('click', event => {
        event.preventDefault();
        if (details.dataset.busy) return;
        details.dataset.busy = '1';
        const done = () => { delete details.dataset.busy; gsap.set(answer, {clearProps: 'height'}); ScrollTrigger.refresh(); };
        if (details.open) {
          gsap.to(answer, {height: 0, duration: .45, ease: 'power3.inOut', onComplete: () => { details.open = false; done(); }});
        } else {
          details.open = true;
          gsap.from(answer, {height: 0, duration: .55, ease: 'power3.out', onComplete: done});
          gsap.from($('p', answer), {y: 16, opacity: 0, duration: .5, delay: .1});
        }
      });
    });
    gsap.from('.faq-list details', {y: 40, opacity: 0, stagger: .08, duration: .9,
      scrollTrigger: {trigger: '.faq-list', start: 'top 85%', once: true}});
  }

  function contactSection() {
    const title = $('.contact-title');
    let chars = [title];
    if (hasSplit) chars = SplitText.create(title, {type: 'words,chars', charsClass: 'char'}).chars;
    gsap.from(chars, {yPercent: 110, rotate: 8, stagger: .04, duration: 1.2, ease: 'expo.out',
      scrollTrigger: {trigger: title, start: 'top 85%', once: true}});

    whileVisible('.contact', [
      gsap.to('.contact .globe-spin', {rotationY: '+=360', duration: 30, ease: 'none', repeat: -1}),
      gsap.to('.contact .sat-orbit', {rotationY: 360, duration: 12, ease: 'none', repeat: -1}),
      gsap.to('.seal-text', {rotation: 360, duration: 16, ease: 'none', repeat: -1})
    ]);
    gsap.fromTo('.seal', {rotation: -120, scale: .6}, {rotation: 0, scale: 1, ease: 'none',
      scrollTrigger: {trigger: '.contact', start: 'top bottom', end: 'center center', scrub: scrub()}});
    gsap.fromTo('.contact .scene3d', {yPercent: 15}, {yPercent: -15, ease: 'none',
      scrollTrigger: {trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: scrub()}});
  }

  function footerSection() {
    const word = $('.footer-word');
    let chars = $$('span', word);
    if (hasSplit) chars = SplitText.create(word, {type: 'words,chars', charsClass: 'char'}).chars;
    gsap.from(chars, {yPercent: 100, stagger: .03, ease: 'none',
      scrollTrigger: {trigger: word, start: 'top bottom', end: 'bottom bottom-=20', scrub: scrub()}});
  }

  // Generic fade-up for supporting copy, batched for performance.
  function batchReveal() {
    const targets = $$('main section:not(.hero) .eyebrow, main section:not(.hero) .body-lg, .pills, .about .link-line, .contact-links, .footer-grid > div, .work-meta, .ai-copy .btn');
    gsap.set(targets, {y: 34, opacity: 0});
    ScrollTrigger.batch(targets, {
      start: 'top 90%', once: true,
      onEnter: batch => gsap.to(batch, {y: 0, opacity: 1, stagger: .08, duration: .9, overwrite: true})
    });
  }

  /* ---------------------------------------------------------
     9. Pointer effects (desktop only)
     --------------------------------------------------------- */
  function pointerEffects() {
    const controller = new AbortController();
    const opts = {signal: controller.signal, passive: true};

    // Cursor follower
    root.classList.add('has-cursor');
    const cursor = $('.cursor');
    const label = $('span', cursor);
    gsap.set(cursor, {xPercent: -50, yPercent: -50, opacity: 0});
    const cx = gsap.quickTo(cursor, 'x', {duration: .35, ease: 'power3'});
    const cy = gsap.quickTo(cursor, 'y', {duration: .35, ease: 'power3'});
    let seen = false;
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (!seen) { seen = true; gsap.set(cursor, {x: e.clientX, y: e.clientY}); gsap.to(cursor, {opacity: 1, duration: .3}); }
      cx(e.clientX); cy(e.clientY);
    }, opts);
    const grow = (big) => {
      gsap.to(cursor, {width: big ? 96 : 14, height: big ? 96 : 14, duration: .45, ease: 'power3.out', overwrite: 'auto'});
      gsap.to(label, {opacity: big ? 1 : 0, scale: big ? 1 : .5, duration: .3, overwrite: true});
    };
    $$('.project, .work-end, .cube-stage').forEach(el => {
      el.addEventListener('pointerenter', () => grow(true), opts);
      el.addEventListener('pointerleave', () => grow(false), opts);
    });
    document.addEventListener('pointerleave', () => gsap.to(cursor, {opacity: 0, duration: .2}), opts);
    document.addEventListener('pointerenter', () => gsap.to(cursor, {opacity: 1, duration: .2}), opts);

    // Magnetic buttons
    $$('.magnetic').forEach(el => {
      const mx = gsap.quickTo(el, 'x', {duration: .5, ease: 'power3'});
      const my = gsap.quickTo(el, 'y', {duration: .5, ease: 'power3'});
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * .28);
        my((e.clientY - r.top - r.height / 2) * .35);
      }, opts);
      el.addEventListener('pointerleave', () => {
        gsap.to(el, {x: 0, y: 0, duration: .9, ease: 'elastic.out(1, .4)', overwrite: true});
      }, opts);
    });

    // Hero: tilt the globe and drift the chips with the pointer.
    const tilt = $('.hero .globe-tilt');
    gsap.set(tilt, {rotationX: -18, rotation: 14});
    const tx = gsap.quickTo(tilt, 'rotationY', {duration: 1, ease: 'power3'});
    const ty = gsap.quickTo(tilt, 'rotationX', {duration: 1, ease: 'power3'});
    const chips = $$('.chip').map((chip, i) => ({
      x: gsap.quickTo(chip, 'x', {duration: 1, ease: 'power3'}), depth: 14 + i * 9
    }));
    $('.hero').addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - .5;
      const ny = e.clientY / innerHeight - .5;
      tx(nx * 30);
      ty(-18 - ny * 22);
      chips.forEach(c => c.x(nx * c.depth * 2));
    }, opts);

    // Why cards: 3D tilt + spotlight
    $$('.why-card').forEach(card => {
      const rx = gsap.quickTo(card, 'rotationX', {duration: .6, ease: 'power3'});
      const ry = gsap.quickTo(card, 'rotationY', {duration: .6, ease: 'power3'});
      const icon = $('.why-icon svg', card);
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', px * 100 + '%');
        card.style.setProperty('--my', py * 100 + '%');
        ry((px - .5) * 14);
        rx((.5 - py) * 14);
      }, opts);
      card.addEventListener('pointerenter', () => gsap.to(icon, {rotation: '+=360', duration: 1, ease: 'power3.inOut'}), opts);
      card.addEventListener('pointerleave', () => { rx(0); ry(0); }, opts);
    });

    return () => {
      controller.abort();
      root.classList.remove('has-cursor');
    };
  }

  /* ---------------------------------------------------------
     10. Boot
     --------------------------------------------------------- */
  const start = () => {
    mm.add(`${MOTION} and ${FINE}`, setupSmoother);   // must exist before other triggers
    mm.add(MOTION, () => {
      const cleanHeader = setupHeader();
      heroScroll();
      const cleanMarquees = marquees();
      aboutSection();
      const cleanStack = servicesStack();
      craftSection();
      const cleanWork = workSlider();
      return () => { cleanHeader(); cleanMarquees(); cleanStack(); cleanWork(); };
    });
    mm.add(`${MOTION} and (min-width: 981px) and (min-height: 620px)`, processPinned);
    mm.add(`${MOTION} and (max-width: 980px), ${MOTION} and (max-height: 619px)`, processFlow);
    mm.add(MOTION, () => {
      whySection();
      aiSection();
      statement();
      faq();
      contactSection();
      footerSection();
      document.querySelectorAll('.split-lines').forEach(el => revealLines(el));
      batchReveal();
    });
    mm.add(`${MOTION} and ${FINE}`, pointerEffects);
    mm.add('(prefers-reduced-motion: reduce)', () => {
      window.addEventListener('scroll', raise, {passive: true});
      raise();
      $('.loader')?.remove();
      return () => window.removeEventListener('scroll', raise);
    });

    ScrollTrigger.refresh();
  };

  const motionAllowed = matchMedia(MOTION).matches;
  if (!motionAllowed) {
    root.classList.remove('has-motion');
    start();
    return;
  }

  // Build everything after fonts settle, behind the loader, then reveal the hero.
  const fontsReady = Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(resolve => setTimeout(resolve, 1500))
  ]);
  fontsReady.then(() => {
    start();
    runLoader(skipped => {
      const intro = heroIntro();
      if (skipped) intro.progress(1);
    });
  });
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
