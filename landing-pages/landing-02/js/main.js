// Keep navigation and project previews usable independently of the CDN.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  document.querySelectorAll('.process details').forEach(step => {
    step.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  const motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({defaults:{duration:.7, ease:'power3.out'}});
    intro.from('.hero .label, h1, .lead', {opacity:0, y:22, stagger:.09})
      .from('.hero svg', {scale:.4, opacity:0, transformOrigin:'center', stagger:.06}, .28)
      .from('.actions a', {opacity:0, y:15, stagger:.08}, .34)
      .from('.tile', {clipPath:'inset(100% 0 0 0)', duration:.95, stagger:{from:'center',each:.09}}, .32);

    document.querySelectorAll('.space h2, .statement').forEach(title => {
      gsap.from(title, {scrollTrigger:{trigger:title,start:'top 93%',once:true},
        opacity:0, y:24, duration:.7, ease:'power2.out'});
    });
    gsap.from('article', {scrollTrigger:{trigger:'.cards',start:'top 90%',once:true},
      opacity:0, y:36, stagger:.1, duration:.65});
    document.querySelectorAll('.frame').forEach(frame => {
      gsap.from(frame, {scrollTrigger:{trigger:frame,start:'top 94%',once:true},
        clipPath:'inset(0 0 100% 0)', duration:.85, ease:'power3.out'});
    });
  });
  motion.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
    gsap.to('.tile:nth-child(2) img', {yPercent:8, ease:'none',
      scrollTrigger:{trigger:'.collage', start:'top 70%', end:'bottom top', scrub:true}});
  });
}
