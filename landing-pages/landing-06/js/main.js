(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];

  // Draw the wire sculpture once. Only the outer layers move during playback.
  const wire = $('.sculpture g');
  const tau = 2 * Math.PI;
  for (let i = 0; i < 156; i++) {
    const u = tau * i / 156;
    const contour = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const points = [];
    for (let j = 0; j < 56; j++) {
      const v = tau * j / 56;
      const tube = 61 + 15 * Math.sin(3 * u + 0.7);
      const radius = 134 + 17 * Math.sin(3 * u) + tube * Math.cos(v);
      const x = radius * Math.cos(u);
      const y = radius * Math.sin(u);
      const z = tube * Math.sin(v) + 51 * Math.cos(u * 2 + 1);
      const projected = y * .77 + z * .64;
      points.push((x * .87 + projected * .49).toFixed(1) + ',' +
        (projected * .87 - x * .49).toFixed(1));
    }
    contour.setAttribute('d', 'M' + points.join('L') + 'Z');
    contour.setAttribute('opacity', .62 + .33 * Math.cos(3 * u));
    wire.append(contour);
  }

  const manifest = $('.manifest');
  for (const node of [...manifest.childNodes]) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map(token => {
      if (!token.trim()) return token;
      const word = document.createElement('span');
      word.className = 'word';
      word.textContent = token;
      return word;
    }));
  }

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  const motionButton = $('.motion');
  let paused = false;

  // The trigger owns the scroll position. Interactions use separate elements.
  function chapter(id, trigger, start = 'top 92%', end = 'top 38%') {
    return gsap.timeline({
      defaults: {ease:'none', duration:1},
      scrollTrigger: {id, trigger, start, end, scrub:.32, invalidateOnRefresh:true}
    });
  }

  function ambient() {
    const loops = [];
    const spin = (element, degrees, duration) => {
      loops.push(gsap.to(element, {rotation:degrees, duration, ease:'none', repeat:-1,
        transformOrigin:'50% 50%'}));
    };
    spin('.outer', 360, 24);
    spin('.inner', -360, 16);
    spin('.scene .lettering', -360, 56);
    spin('.seal .lettering', 360, 32);
    loops.push(gsap.to('.float', {yPercent:2, rotation:6, duration:4,
      repeat:-1, yoyo:true, ease:'sine.inOut'}));

    const belts = all('.ticker').map((strip, i) => {
      // Two identical halves eliminate the seam, even on wide monitors.
      const original = strip.firstElementChild;
      for (let n = 0; n < 3; n++) strip.append(original.cloneNode(true));
      return gsap.fromTo(strip, {xPercent:i ? -50 : 0}, {
        xPercent:i ? 0 : -50, ease:'none', repeat:-1, duration:i ? 56 : 74
      });
    });
    loops.push(...belts);
    let direction = 1;
    const pace = ScrollTrigger.create({start:0, end:'max', onUpdate:self => {
      if (self.direction === direction || paused) return;
      direction = self.direction;
      belts.forEach((belt,i) => gsap.to(belt, {timeScale:i ? 1-.2*direction : 1+.2*direction,
        duration:.4, overwrite:true}));
    }});
    function setPlayback() {
      motionButton.hidden = false;
      const label = (paused ? 'Resume' : 'Pause') + ' decorative motion';
      motionButton.setAttribute('aria-label', label);
      motionButton.title = label;
      motionButton.textContent = paused ? '▷' : 'Ⅱ';
      loops.forEach(tween => tween.paused(paused));
    }
    function toggle() { paused = !paused; setPlayback(); }
    motionButton.addEventListener('click', toggle);
    setPlayback();
    return () => {
      motionButton.hidden = true;
      motionButton.removeEventListener('click', toggle);
      pace.kill();
      belts.forEach(tween => gsap.killTweensOf(tween));
      all('.ticker div+div').forEach(copy => copy.remove());
    };
  }

  function opening() {
    const entrance = gsap.timeline({defaults:{ease:'power3.out'}});
    entrance.from('h1 b',{yPercent:116, duration:.94, stagger:.105})
      .from('.copy .label, .copy .lead, .actions a',{opacity:0, y:20, duration:.65, stagger:.09},.22)
      .from('.sculpture',{scale:.38, rotation:-55, opacity:0, duration:1.38},.05)
      .from('.orbit, .scene .lettering',{scale:.72, opacity:0, stagger:.08, duration:.9},.32);
    if (scrollY > 100 || location.hash) entrance.progress(1);

    chapter('hero','#home','top top','bottom top')
      .to('.copy',{yPercent:-18},0)
      .to('.scene',{rotation:32,scale:.74,yPercent:18},0);
    gsap.to('.progress',{scaleX:1, ease:'none', scrollTrigger:{start:0,end:'max',scrub:true}});
    gsap.fromTo('.bar',{y:0},{y:-2,duration:.3,scrollTrigger:{
      trigger:'#home',start:'top -12px',toggleActions:'play none none reverse'
    }});
    chapter('statement','#about','top 84%','bottom 73%')
      .from('.manifest > *',{opacity:.26, stagger:.23})
      .from('#about .lead',{y:32,opacity:.35},.65);
  }

  function servicesAndWork() {
    chapter('expertise','#services','top 95%','top 35%')
      .from('#services h2',{xPercent:-7,letterSpacing:'-.015em'});
    all('article').forEach((row,i) => {
      const image = row.querySelector('figure');
      chapter(row.id,row,'top 93%','top 32%')
        .from(image,{clipPath:i%2 ? 'inset(0 0 0 92% round 18px)' : 'inset(0 92% 0 0 round 18px)'},0)
        .from(image.firstElementChild,{scale:1.28},0)
        .from(row.querySelectorAll('.detail > *'),{y:42,opacity:.16,stagger:.1},0);
    });
    chapter('portfolio-title','#work','top 90%','top 24%')
      .from('.work-title h2',{xPercent:15,opacity:.28});
  }

  function closing() {
    chapter('process','#process','top 89%','bottom 76%')
      .from('#process h2',{y:50},0)
      .from('#process li',{y:45,opacity:.2,stagger:.4},0);
    chapter('workflow','#automation','top 91%','top 24%')
      .from('.feature figure',{clipPath:'circle(6% at 50% 50%)',rotation:-18},0)
      .from('.feature img',{scale:1.34},0)
      .from('.feature > div',{y:60,opacity:.3},0);
    chapter('faq','#questions','top 92%','top 37%')
      .from('#questions details',{y:30,opacity:.3,stagger:.16});
    chapter('contact','#contact','top 94%','clamp(bottom 90%)')
      .from('.closing h2',{letterSpacing:'-.01em',y:65},0)
      .from('.seal',{scale:.5,rotation:-80},0)
      .from('.closing .under',{opacity:.3,y:30,stagger:.18},.15);
  }

  function pinPortfolio() {
    const stage = $('.stage');
    const gallery = $('.gallery');
    const cards = all('.gallery button');
    const controls = $('.slide-actions');
    const [prev, next] = controls.querySelectorAll('button');
    stage.classList.add('travel');
    controls.hidden = false;
    const distance = () => Math.max(1, gallery.scrollWidth - gallery.clientWidth);
    const timeline = gsap.timeline({
      defaults:{ease:'none',duration:1},
      scrollTrigger:{id:'portfolio',trigger:stage,pin:true,start:'top 84px',end:()=>'+='+distance(),
        scrub:.2,invalidateOnRefresh:true,anticipatePin:1,refreshPriority:1}
    });
    timeline.to(gallery,{x:()=>-distance()},0)
      .to('.meter div',{xPercent:200},0);
    const trigger = timeline.scrollTrigger;
    function jump(index, instant = false) {
      const card = cards[index];
      const offset = card.offsetLeft - cards[0].offsetLeft;
      const position = Math.max(0,Math.min(distance(),offset-(gallery.clientWidth-card.clientWidth)/2));
      window.scrollTo({top:trigger.start+position,behavior:instant?'instant':'smooth'});
    }
    function focus(event) {
      if (event.target.matches('button:focus-visible')) jump(cards.indexOf(event.target),true);
    }
    const move = delta => () => jump(gsap.utils.clamp(0,2,Math.round(trigger.progress*2)+delta));
    prev.onclick = move(-1);
    next.onclick = move(1);
    gallery.addEventListener('focusin',focus);
    return () => {
      stage.classList.remove('travel');
      controls.hidden = true;
      prev.onclick = next.onclick = null;
      gallery.removeEventListener('focusin',focus);
    };
  }

  // Quick setters respond to the mouse without hijacking the native cursor.
  function pointerEffects() {
    const controller = new AbortController();
    const options = {signal:controller.signal};
    function follow(area, layer, strength) {
      const x = gsap.quickTo(layer,'x',{duration:.55,ease:'power3.out'});
      const y = gsap.quickTo(layer,'y',{duration:.55,ease:'power3.out'});
      area.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse') return;
        const rect = area.getBoundingClientRect();
        x(((event.clientX-rect.left)/rect.width-.5)*strength);
        y(((event.clientY-rect.top)/rect.height-.5)*strength);
      },options);
      area.addEventListener('pointerleave',()=>{x(0);y(0);},options);
    }
    follow($('#home'),$('.pointer-layer'),55);
    all('.btn').forEach(button => follow(button,button.querySelector('span'),14));
    all('.gallery button').forEach(card => {
      const img = card.querySelector('img');
      follow(card,img,24);
      const zoom = gsap.to(img,{scale:1.09,duration:.45,paused:true});
      card.addEventListener('pointerenter',()=>zoom.play(),options);
      card.addEventListener('pointerleave',()=>zoom.reverse(),options);
    });
    return () => controller.abort();
  }

  // Ease discrete wheel steps on the native page, keeping ScrollTrigger's
  // scroll position in sync with the scrollbar, anchors and pinned gallery.
  function smoothWheel() {
    const listeners = new AbortController();
    const {signal} = listeners;
    const position = {y:scrollY};
    let target = scrollY;
    let lastY = scrollY;
    const glide = gsap.quickTo(position, 'y', {
      duration:.46, ease:'power2.out',
      onUpdate() {
        window.scrollTo({top:position.y, behavior:'instant'});
        lastY = scrollY;
      }
    });

    function stop() {
      glide.tween.pause();
      target = position.y = lastY = scrollY;
    }
    function wheel(event) {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey || !event.deltaY || event.deltaX ||
          event.target.closest('dialog, .dropdown, nav.open, select, textarea') ||
          $('dialog[open]')) {
        stop();
        return;
      }
      // Preserve native precision scrolling and trackpad momentum.
      if (event.deltaMode === 0 && Math.abs(event.deltaY) < 40) {
        stop();
        return;
      }
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      const delta = event.deltaY * unit;
      if (!glide.tween.isActive() || (target - scrollY) * delta < 0) stop();
      target = gsap.utils.clamp(0, ScrollTrigger.maxScroll(window), target + delta);
      if (target === scrollY) return;
      event.preventDefault();
      glide(target);
    }
    window.addEventListener('wheel', wheel, {passive:false, signal});
    window.addEventListener('scroll', () => {
      if (Math.abs(lastY - scrollY) > 1) stop();
    }, {passive:true, signal});
    for (const type of ['keydown','pointerdown','touchstart','resize','hashchange','pagehide']) {
      window.addEventListener(type, stop, {capture:true, passive:true, signal});
    }
    return () => {
      listeners.abort();
      stop();
    };
  }

  const allowed = '(prefers-reduced-motion: no-preference)';
  media.add(allowed + ' and (hover: hover) and (pointer: fine)',smoothWheel);
  media.add(allowed, () => {
    const cleanup = ambient();
    opening();
    servicesAndWork();
    closing();
    return cleanup;
  });
  media.add(allowed + ' and (min-width: 1000px) and (min-height: 740px)',pinPortfolio);
  media.add(allowed + ' and (max-width: 999px), ' + allowed + ' and (max-height: 739px)', () => {
    all('.gallery button').forEach(card => chapter(card.id,card,'top 96%','top 48%')
      .from(card.querySelector('.frame'),{clipPath:'inset(0 0 74% 0)'}));
  });
  media.add(allowed + ' and (hover: hover) and (pointer: fine)',pointerEffects);
  all('#questions details').forEach(row => row.addEventListener('toggle',()=>ScrollTrigger.refresh()));
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();
