const preview = document.querySelector('dialog');
const artwork = preview.querySelector('img');
const projects = [...document.querySelectorAll('.gallery button')];
const [previous, next] = preview.querySelectorAll('.controls button');
let activeProject = 0;

function showProject(index) {
  activeProject = (index + projects.length) % projects.length;
  const project = projects[activeProject];
  const source = project.querySelector('img');
  artwork.src = source.src;
  artwork.alt = source.alt;
  preview.querySelector('small').textContent = project.querySelector('small').textContent;
  preview.querySelector('h3').textContent = project.querySelector('b').firstChild.textContent.trim();
  if (!preview.open) preview.showModal();
}

projects.forEach((project, index) => {
  project.addEventListener('click', () => showProject(index));
  const tile = document.querySelector('.tile[href="#' + project.id + '"]');
  tile?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showProject(index);
  });
});
previous.addEventListener('click', () => showProject(activeProject - 1));
next.addEventListener('click', () => showProject(activeProject + 1));
preview.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') previous.click();
  if (event.key === 'ArrowRight') next.click();
});
preview.addEventListener('click', event => {
  if (event.target === preview) preview.close();
});


