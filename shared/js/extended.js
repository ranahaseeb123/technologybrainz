// Manual controls also work when GSAP is unavailable.
const track = document.querySelector('.track');
const [back, forward] = document.querySelectorAll('.reel button');
const remaining = () => track.scrollWidth - track.clientWidth;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let carouselTrigger;

function updateControls() {
  back.disabled = track.scrollLeft < 2;
  forward.disabled = track.scrollLeft >= remaining() - 2;
}
function stepSlide(direction) {
  const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
  const target = Math.max(0, Math.min(remaining(), track.scrollLeft + direction * step));
  const behavior = reduceMotion.matches ? 'instant' : 'smooth';
  if (carouselTrigger) {
    const {start, end} = carouselTrigger;
    window.scrollTo({top:start + (end-start) * target / remaining(), behavior});
  } else track.scrollTo({left:target, behavior});
}
back.addEventListener('click', () => stepSlide(-1));
forward.addEventListener('click', () => stepSlide(1));
track.addEventListener('scroll', updateControls, {passive:true});
new ResizeObserver(updateControls).observe(track);
updateControls();

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const enhancements = gsap.matchMedia();
  enhancements.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.roles > div', {opacity:0, y:24, stagger:.09, duration:.6,
      scrollTrigger:{trigger:'.roles', start:'top 92%', once:true}});
    gsap.from('.growth img', {clipPath:'inset(0 100% 0 0)', duration:1, ease:'power3.out',
      scrollTrigger:{trigger:'.growth', start:'top 86%', once:true}});
  });
  document.querySelectorAll('.faq details').forEach(row => {
    row.addEventListener('toggle', () => ScrollTrigger.refresh());
  });
  if (track.hasAttribute('data-scroll')) {
    enhancements.add('(min-width: 1151px) and (min-height: 830px) and (prefers-reduced-motion: no-preference)', () => {
      const panel = track.closest('.wrap');
      track.style.scrollSnapType = 'none';
      carouselTrigger = ScrollTrigger.create({
        id:'service-reel', trigger:panel, pin:panel, start:'top 105px',
        end:() => '+=' + remaining(), invalidateOnRefresh:true,
        onUpdate:self => { track.scrollLeft = self.progress * remaining(); }
      });
      return () => {
        carouselTrigger = null;
        track.style.scrollSnapType = '';
        track.scrollLeft = 0;
      };
    });
  }
}
