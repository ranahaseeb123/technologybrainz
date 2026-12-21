const header = document.querySelector('header');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const services = nav.querySelector('details');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  if (!open) services.open = false;
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (event.target.closest('a') || !header.contains(event.target)) setMenu(false);
  if (!services.contains(event.target)) services.open = false;
});
header.addEventListener('focusout', event => {
  if (!event.relatedTarget) return;
  if (!header.contains(event.relatedTarget)) setMenu(false);
  else if (!services.contains(event.relatedTarget)) services.open = false;
});
header.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (services.open) {
    services.open = false;
    services.querySelector('summary').focus();
  } else if (nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const sections = [...document.querySelectorAll('main > section[id]')];
const links = nav.querySelectorAll(':scope > a, summary');
const mobile = matchMedia('(max-width: 900px)');
mobile.addEventListener('change', () => setMenu(false));

function updateHeader() {
  header.classList.toggle('raised', scrollY > 15);
  let current = sections.filter(section => section.getBoundingClientRect().top <= 125).pop();
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = sections.at(-1);
  links.forEach(item => {
    if ((item.hash || '#services') === '#' + current?.id) item.setAttribute('aria-current','location');
    else item.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateHeader, {passive:true});
window.addEventListener('resize', updateHeader);
updateHeader();
