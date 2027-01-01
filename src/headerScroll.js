// Header sobe e some ao rolar a página para baixo e reaparece ao rolar para cima.
const header = document.querySelector('header');
let lastScrollY = window.scrollY;
let anchorJump = false;
let ticking = false;

function updateHeader() {
  ticking = false;
  const y = window.scrollY;
  // Salto por âncora do próprio header não esconde: a pessoa acabou de navegar.
  if (anchorJump) {
    anchorJump = false;
    header.classList.remove('header-hidden');
    lastScrollY = y;
    return;
  }
  if (y <= 90) {
    header.classList.remove('header-hidden');
    lastScrollY = y;
    return;
  }
  const delta = y - lastScrollY;
  if (Math.abs(delta) < 8) return;
  const menuOpen = document.getElementById('nav')?.classList.contains('open');
  if (delta > 0 && !menuOpen && !header.contains(document.activeElement)) {
    header.classList.add('header-hidden');
  } else if (delta < 0) {
    header.classList.remove('header-hidden');
  }
  lastScrollY = y;
}

header.addEventListener('click', event => {
  if (event.target.closest('a[href^="#"]')) {
    anchorJump = true;
    setTimeout(() => { anchorJump = false; }, 600);
  }
});
header.addEventListener('focusin', () => header.classList.remove('header-hidden'));
window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateHeader);
  }
}, { passive: true });
