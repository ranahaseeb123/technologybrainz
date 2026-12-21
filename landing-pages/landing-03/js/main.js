if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const animation = gsap.matchMedia();
  document.querySelectorAll('.process details').forEach(step => {
    step.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  animation.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.banner img',{scale:1.09,duration:1.45,ease:'power2.out'});
    gsap.from('.banner .wrap > *, .directory a',{opacity:0,y:16,stagger:.075,duration:.65});
    document.querySelectorAll('.space').forEach(section=>{
      const elements=section.querySelectorAll('h2, article, .frame, .benefits > div');
      if (elements.length) gsap.from(elements,{scrollTrigger:{trigger:section,start:'top 88%',once:true},opacity:0,y:18,stagger:.09,duration:.6});
    });
  });

}
