const $ = selector => document.querySelector(selector);
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const wide = matchMedia('(min-width:761px)');
const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  $('#nav').classList.toggle('open', open);
  menu.textContent = open ? '×' : '☰';
}
document.addEventListener('click', e => toggleMenu(e.target === menu && menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const steps = [
  ['Conversa', $('.process .desc').textContent],
  ['Plano do site', 'Organizo as páginas, defino os recursos e apresento o orçamento e o cronograma.'],
  ['Desenvolvimento', 'Construo as telas e conecto formulários, banco de dados e integrações.'],
  ['Revisão', 'Você testa a prévia. Reviso a navegação, os textos e os detalhes em diferentes telas.'],
  ['Site no ar', 'Publico o site no seu domínio e mostro como acompanhar o funcionamento.']
];

const slides = [...document.querySelectorAll('.slide')];
function autoplay(scene, advance) {
  const toggle = scene.querySelector('#autoplay');
  const live = scene.querySelector('[aria-live]');
  let visible = false;
  let paused = !motion.matches;
  let touching = false;
  let timer;

  function schedule() {
    clearTimeout(timer);
    const running = visible && !paused && !document.hidden && !touching &&
      !scene.querySelector('.slide:focus-visible');
    live.setAttribute('aria-live', running ? 'off' : 'polite');
    if (running) timer = setTimeout(() => {
      advance();
      schedule();
    }, 2800);
  }

  function setPaused(value) {
    paused = value;
    toggle.textContent = paused ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', paused ? 'Retomar rotação' : 'Pausar rotação');
    schedule();
  }

  toggle.hidden = false;
  toggle.onclick = () => setPaused(!paused);
  setPaused(paused);
  motion.addEventListener('change', () => setPaused(!motion.matches));
  document.addEventListener('visibilitychange', schedule);
  scene.addEventListener('focusin', schedule);
  scene.addEventListener('focusout', () => queueMicrotask(schedule));
  scene.addEventListener('pointerdown', () => { touching = true; schedule(); });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, () => {
      if (touching) { touching = false; schedule(); }
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    schedule();
  }, {threshold: .35}).observe(scene.querySelector('.stage'));
  return schedule;
}

function sequence(selector, gallery) {
  const scene = $(selector);
  const track = scene.parentElement;
  const controls = scene.querySelectorAll('button:not(#autoplay)');
  let current = -1;
  let rotation = 0;
  function render(index) {
    if (index === current) return;
    if (gallery && current !== -1) {
      const delta = index - current;
      rotation += delta === 4 ? -1 : delta === -4 ? 1 : delta;
    }
    current = index;
    const slide = slides[index];
    const [title, description] = gallery ? [slide.getAttribute("aria-label"), slide.dataset.info] : steps[index];
    scene.querySelector('h3').textContent = title;
    scene.querySelector('.desc').textContent = description;
    scene.querySelector('.count b').textContent = '0' + (index + 1);
    scene.style.setProperty('--progress', (index + 1) * 20 + '%');
    if (gallery) {
      slides.forEach((item, i) => {
        const pos = (i - index + 7) % 5 - 2;
        item.style.setProperty('--angle', ((i > 2 ? i - 5 : i) - rotation) * 72 + 'deg');
        item.dataset.pos = pos;
        item.inert = Math.abs(pos) > 1;
        item.tabIndex = pos ? -1 : 0;
      });
    } else {
      scene.querySelectorAll('.window>div').forEach((el,i) => el.hidden = i !== index);
    }
  }
  const pinned = () => !gallery && wide.matches && motion.matches && innerHeight >= 650;
  const distance = () => track.offsetHeight - scene.offsetHeight;
  const restart = gallery ? autoplay(scene, () => render((current + 1) % slides.length)) : null;
  function go(index) {
    restart?.();
    index = (index + 5) % 5;
    if (pinned()) scrollTo(0, scrollY + track.getBoundingClientRect().top + distance() * index / 4);
    render(index);
  }
  controls.forEach((button,i) => button.onclick = () => go(current + (i ? 1 : -1)));
  scene.onkeydown = e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
    if (gallery && e.target.matches('.slide')) slides[current].focus({preventScroll:true});
  };
  if (gallery) slides.forEach((item,i) => item.onclick = e => {
    if (i !== current) { e.preventDefault(); go(i); }
  });
  let start;
  scene.addEventListener('touchstart', e => start = e.touches[0], {passive:true});
  scene.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    if (Math.abs(dx) > Math.max(45, Math.abs(e.changedTouches[0].clientY))) go(current + (dx < 0 ? 1 : -1));
  });
  render(0);
  return () => {
    if (!pinned()) return;
    const progress = -track.getBoundingClientRect().top / distance();
    render(Math.max(0,Math.min(4, Math.round(progress * 4))));
  };
}
const projects = sequence('.gallery', true);
const processSteps = sequence('.process', false);
function update() {
  const services = $('#servicos').getBoundingClientRect();
  $('header').classList.toggle('compact',scrollY > 80);
  $('header').classList.toggle('light',services.top < 55 && services.bottom > 55);
  projects();
  processSteps();
}
addEventListener('scroll', update, {passive:true});
addEventListener('resize', update);
update();

function intro() {
  const layer = $('#intro');
  const canvas = layer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  layer.hidden = false;
  const w = canvas.width = innerWidth;
  const h = canvas.height = innerHeight;
  const metal = ctx.createLinearGradient(0,h*.42,0,h*.64);
  ['#111','#fff','#444','#ddd','#fff','#111','#aaa','#222','#fff'].forEach((color,i) => metal.addColorStop(i/8,color));
  const drops = Array.from({length:550}, () => [Math.random()-.5,Math.random(),Math.random()*3]);
  const start = performance.now();
  function draw(now) {
    const t = (now-start)/1000;
    if (t>2.5 || scrollY>10 || !motion.matches) { layer.hidden = true; return; }
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = metal;
    ctx.globalAlpha = Math.max(0,Math.min(1,(1.15-t)*3));
    // Two irregular edges converge as the liquid ribbon breaks up.
    ctx.beginPath();
    for (const sign of [1,-1]) {
      for(let i=0;i<=w;i+=2) {
        const x = sign*(i-w/2);
        const bulge = Math.exp(-Math.abs(x)/(w*.08));
        const ripple = Math.sin(x/45+t*9)*.028 + Math.cos(x/15-t*12)*.009 + Math.sin(x/4+t*16)*bulge*.03;
        ctx.lineTo(x+w/2,h*(.59+ripple-bulge*t*.22+sign*(.026+.12*bulge)*Math.max(0,1-t)));
      }
    }
    ctx.fill();
    ctx.globalAlpha = Math.min(1,Math.max(0,1.9-t));
    for(const [x,v,r] of drops) {
      const age = Math.max(0,t-.22-v*.28);
      const y = Math.min(.94,.55-age*(.3+v*.7)+.83*age*age);
      ctx.fillRect(w*(.5+x*(.15+age)),h*y,r,r*1.6);
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  const values = [...document.querySelectorAll('.stats strong')].slice(1);
  const targets = values.map(el=>Number(el.textContent));
  function count(now) {
    const fraction = Math.min(1,(now-start-2050)/950);
    if (fraction >= 0) values.forEach((el,i)=>el.textContent=Math.round(targets[i]*fraction));
    if (fraction < 1) requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
}
if (motion.matches && !location.hash && !scrollY) intro();
