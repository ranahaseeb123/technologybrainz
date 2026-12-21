if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const animation = gsap.matchMedia();
  document.querySelectorAll('.process details').forEach(step => {
    step.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  animation.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline().from('h1 span',{xPercent:-18,autoAlpha:0,stagger:.14,duration:.85,ease:'power4.out'})
      .from('.cover img',{clipPath:'inset(0 0 100% 0)',duration:.9},.12)
      .from('.disc',{scale:0,rotation:40,ease:'back.out(1.4)'},.6);
    gsap.to('.progress',{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:true}});
    gsap.to('.ribbon div',{xPercent:-42,ease:'none',scrollTrigger:{trigger:'.ribbon',start:'top bottom',end:'bottom top',scrub:true}});
    document.querySelectorAll('.space').forEach(section=>{
      const heading=section.querySelector('h2');
      gsap.from(heading,{clipPath:'inset(0 0 100% 0)',y:24,duration:.8,ease:'power3.out',
        scrollTrigger:{trigger:heading,start:'top 95%',once:true}});
      const rows=section.querySelectorAll('article,.benefits > div,details,.quote,.statement,.slide,#contact a');
      if(rows.length) gsap.from(rows,{opacity:0,y:28,stagger:.06,duration:.65,
        scrollTrigger:{trigger:rows[0],start:'top 96%',once:true}});
    });
  });
  animation.add('(min-width: 1000px) and (min-height: 750px) and (prefers-reduced-motion: no-preference)', () => {
    const stage = document.querySelector('#work');
    const strip = stage.querySelector('.gallery');
    stage.classList.add('moving');
    const distance = () => strip.scrollWidth - strip.clientWidth;
    const travel = gsap.to(strip,{x:()=>-distance(),ease:'none',
      scrollTrigger:{id:'studio',trigger:stage,start:'top 94px',pin:true,scrub:true,
        end:()=>'+='+distance(),invalidateOnRefresh:true}});
    // Keep tabbed projects inside the pinned viewport.
    function showFocused(event) {
      if (!event.target.matches('button:focus-visible')) return;
      const trigger = travel.scrollTrigger;
      const offset = event.target.offsetLeft - strip.firstElementChild.offsetLeft;
      window.scrollTo({top:trigger.start + Math.min(distance(),offset),behavior:'instant'});
    }
    strip.addEventListener('focusin',showFocused);
    gsap.to('.cover img',{yPercent:12,rotation:-3,scrollTrigger:{trigger:'.cover',start:'top top',end:'bottom top',scrub:true}});
    return () => {
      strip.removeEventListener('focusin',showFocused);
      stage.classList.remove('moving');
    };
  });
}
