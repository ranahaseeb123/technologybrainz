const choices = [...document.querySelectorAll('.choices button')];
choices.forEach(choice => {
  choice.addEventListener('click', () => {
    choices.forEach(button => {
      button.setAttribute('aria-pressed', String(button === choice));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== choice;
    });
    const panel = document.getElementById(choice.getAttribute('aria-controls'));
    if (window.gsap && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.fromTo(panel,{opacity:.3,y:10},{opacity:1,y:0,duration:.45,overwrite:true});
    }
    window.ScrollTrigger?.refresh();
  });
});

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const animation = gsap.matchMedia();
  document.querySelectorAll('.process details').forEach(step => {
    step.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  animation.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.mast > *',{y:24,opacity:0,stagger:.12,duration:.75,ease:'power2.out'});
    gsap.from('.chooser',{clipPath:'inset(0 48% 0 48%)',duration:1,ease:'power3.inOut'});
    document.querySelectorAll('.space h2,.gallery button,.cards article').forEach(element=>{
      gsap.from(element,{opacity:0,y:22,rotation:1.5,duration:.7,scrollTrigger:{trigger:element,start:'top 94%',once:true}});
    });
  });

}
