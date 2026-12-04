const slides = document.getElementById('project-slides');
const previousProject = document.getElementById('previous-project');
const nextProject = document.getElementById('next-project');

function updateProjectArrows() {
    previousProject.disabled = slides.scrollLeft <= 1;
    nextProject.disabled = slides.scrollWidth - slides.clientWidth - slides.scrollLeft <= 1;
}

function moveProject(direction) {
    const [first, second] = slides.children;
    if (!second) return;

    const step = second.offsetLeft - first.offsetLeft;
    const target = Math.round(slides.scrollLeft / step) + direction;
    slides.scrollTo({
        left: target * step,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
}

previousProject.addEventListener('click', () => moveProject(-1));
nextProject.addEventListener('click', () => moveProject(1));
slides.addEventListener('scroll', updateProjectArrows, { passive: true });
new ResizeObserver(updateProjectArrows).observe(slides);
updateProjectArrows();
