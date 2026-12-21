if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const animation = gsap.matchMedia();
  document.querySelectorAll('.process details').forEach(step => {
    step.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  animation.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline().from('.launch h1',{opacity:0,x:-50,duration:.8})
      .from('.chip i',{opacity:0,scale:.5,stagger:.14,duration:.75,ease:'back.out(1.3)'},0)
      .from('.engine span,.launch a',{opacity:0,y:18,stagger:.08},.5);
    gsap.to('.chip',{y:-12,yoyo:true,repeat:2,duration:1.45,ease:'sine.inOut'});
    document.querySelectorAll('.space h2,.gallery button').forEach(item=>{
      gsap.from(item,{scrollTrigger:{trigger:item,start:'top 94%',once:true},y:35,opacity:0,duration:.65});
    });
  });
  document.querySelectorAll('.cards details').forEach(item => item.ontoggle = () => ScrollTrigger.refresh());
}
