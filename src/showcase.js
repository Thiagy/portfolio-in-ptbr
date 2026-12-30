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
const orbitStep = 360 / slides.length;
const wrapIndex = (index, total) => ((index % total) + total) % total;
const orbitOffset = (index, current) => {
  const distance = wrapIndex(index - current, slides.length);
  return distance > slides.length / 2 ? distance - slides.length : distance;
};
function autoplay(scene, advance) {
  const toggle = scene.querySelector('#autoplay');
  const live = scene.querySelector('[aria-live]');
  const previews = [...scene.querySelectorAll('.slide video')];
  const blocked = new WeakSet();
  let visible = false;
  // A preferência inicial pode ser alterada explicitamente pelo botão de reprodução.
  let paused = !motion.matches || Boolean(navigator.connection?.saveData);
  let touching = false;
  let timer;

  function schedule() {
    clearTimeout(timer);
    const preview = previews.find(video => video.closest('.slide').dataset.pos === '0');
    const active = visible && !document.hidden;
    const running = active && !paused && !touching &&
      !scene.querySelector('.slide:focus-visible, .slide :focus-visible, .project-details :focus-visible');
    live.setAttribute('aria-live', running ? 'off' : 'polite');

    for (const video of previews) {
      if (video !== preview || !running) {
        video.pause();
        if (video !== preview) {
          blocked.delete(video);
          if (video.currentTime) video.currentTime = 0;
        }
      } else if (!blocked.has(video) && video.paused && !video.ended && !video.error) {
        video.play().catch(error => {
          if (error.name === 'AbortError') return;
          blocked.add(video);
          schedule();
        });
      }
    }
    if (running) {
      // Give slow connections a limit without cutting a normal preview short.
      queueNext(preview && !blocked.has(preview) && !preview.error ? (preview.ended ? 800 : 35000) : 2800);
    }
  }

  for (const video of previews) {
    video.addEventListener('ended', schedule);
    video.addEventListener('error', schedule);
  }
  function queueNext(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      advance();
      schedule();
    }, delay);
  }

  function setPaused(value) {
    paused = value;
    toggle.classList.toggle('playing', !paused);
    toggle.setAttribute('aria-label', paused ? 'Retomar rotação' : 'Pausar rotação');
    schedule();
  }

  toggle.hidden = false;
  toggle.onclick = () => setPaused(!paused);
  setPaused(paused);
  motion.addEventListener('change', () => setPaused(!motion.matches || Boolean(navigator.connection?.saveData)));
  document.addEventListener('visibilitychange', schedule);
  scene.addEventListener('focusin', schedule);
  scene.addEventListener('focusout', () => queueMicrotask(schedule));
  scene.addEventListener('pointerdown', e => { if (e.isPrimary) { touching = true; schedule(); } });
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, e => {
      if (e.isPrimary && touching) { touching = false; schedule(); }
    });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .35;
    schedule();
  }, {threshold: .35}).observe(scene.querySelector('.stage'));
  return schedule;
}

// A rotação começa no ângulo visível, inclusive durante uma transição automática.
function bindOrbitDrag(scene, moveBy) {
  const stage = scene.querySelector('.stage');
  let gesture = null;
  let suppressClick = false;
  let settleTimer;

  scene.addEventListener('dragstart', event => event.preventDefault());
  scene.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('button')) return;
    suppressClick = false;
    if (!stage.contains(event.target)) return;
    gesture = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      step: Math.min(360, stage.clientWidth * .4)
    };
  });

  scene.addEventListener('pointermove', event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.angles) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        gesture = null;
        return;
      }
      suppressClick = true;
      scene.setPointerCapture(event.pointerId);
      gesture.angles = slides.map(item => parseFloat(getComputedStyle(item).getPropertyValue('--angle')));
      scene.classList.add('dragging');
    }
    const offset = Math.max(-1, Math.min(1, dx / gesture.step)) * orbitStep;
    slides.forEach((item, i) => item.style.setProperty('--angle', gesture.angles[i] + offset + 'deg'));
  });

  function finish(event) {
    if (event.type === 'lostpointercapture' && event.target !== scene) return;
    if (!gesture || gesture.id !== event.pointerId) return;
    const {x, step, angles} = gesture;
    gesture = null;
    if (!angles) return;
    const dx = event.clientX - x;
    const commit = event.type === 'pointerup' && Math.abs(dx) >= Math.min(30, step * .17);
    scene.classList.remove('dragging');
    scene.classList.add('settling');
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => scene.classList.remove('settling'), 350);
    moveBy(commit ? -Math.sign(dx) : 0);
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    scene.addEventListener(type, finish);
  }
  scene.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

function sequence(selector, gallery) {
  const scene = $(selector);
  const track = scene.parentElement;
  const controls = scene.querySelectorAll('button:not(#autoplay)');
  const panels = [...scene.querySelectorAll('.project-links')];
  const project = gallery && new URLSearchParams(location.search).get('projeto');
  const initial = project ? Math.max(0, slides.findIndex(slide => slide.dataset.project === project)) : 0;
  let current = -1;
  let rotation = initial ? orbitOffset(initial, 0) : 0;
  const total = gallery ? slides.length : steps.length;
  function render(index) {
    if (index === current && !gallery) return;
    if (gallery && current !== -1) {
      rotation += orbitOffset(index, current);
    }
    current = index;
    if (gallery) {
      scene.querySelector('.gallery-status').textContent = panels[index].querySelector('strong').textContent;
      panels.forEach((panel, i) => { panel.hidden = i !== index; });
      slides.forEach((item, i) => {
        const pos = orbitOffset(i, index);
        item.style.setProperty('--angle', (orbitOffset(i, 0) - rotation) * orbitStep + 'deg');
        item.dataset.pos = pos;
        item.inert = Math.abs(pos) > 1;
        const name = panels[i].querySelector('strong').textContent;
        item.setAttribute('aria-label', (pos ? 'Selecionar projeto ' : 'Assistir ao vídeo completo de ') + name);
        item.tabIndex = pos ? -1 : 0;
      });
    } else {
      const [title, description] = steps[index];
      scene.querySelector('h3').textContent = title;
      scene.querySelector('.desc').textContent = description;
      scene.querySelector('.count b').textContent = String(index + 1).padStart(2, '0');
      scene.style.setProperty('--progress', (index + 1) * 100 / total + '%');
      scene.querySelectorAll('.window>div').forEach((el,i) => el.hidden = i !== index);
    }
  }
  const pinned = () => !gallery && wide.matches && motion.matches && innerHeight >= 650;
  const distance = () => track.offsetHeight - scene.offsetHeight;
  const restart = gallery ? autoplay(scene, () => render(wrapIndex(current + 1, total))) : null;
  function go(index) {
    index = wrapIndex(index, total);
    if (pinned()) scrollTo(0, scrollY + track.getBoundingClientRect().top + distance() * index / 4);
    render(index);
    restart?.();
  }
  controls.forEach((button,i) => button.onclick = () => go(current + (i ? 1 : -1)));
  scene.onkeydown = e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
    if (gallery && e.target.closest('.project-details, .slide')) {
      const linkIndex = [...e.target.closest('.project-links')?.querySelectorAll('a') || []].indexOf(e.target);
      panels[current]?.querySelectorAll('a')[Math.max(0, linkIndex)]?.focus({preventScroll:true});
    }
  };
  if (gallery) slides.forEach((item,i) => item.onclick = e => {
    if (i !== current) { e.preventDefault(); go(i); }
  });
  if (gallery) {
    bindOrbitDrag(scene, delta => go(current + delta));
  } else {
    let start;
    scene.addEventListener('touchstart', e => start = e.touches[0], {passive:true});
    scene.addEventListener('touchend', e => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      if (Math.abs(dx) > Math.max(45, Math.abs(e.changedTouches[0].clientY))) go(current + (dx < 0 ? 1 : -1));
    });
  }
  render(initial);
  return () => {
    if (!pinned()) return;
    const progress = -track.getBoundingClientRect().top / distance();
    render(Math.max(0,Math.min(4, Math.round(progress * 4))));
  };
}
// Mantém válidos os links compartilhados quando todos os projetos estavam na órbita.
const projectUrl = new URL(location.href);
const requestedProject = document.getElementById(projectUrl.searchParams.get('projeto'));
if (requestedProject?.matches('.feature-card') && (!location.hash || location.hash === '#latest-projects')) {
  projectUrl.searchParams.delete('projeto');
  projectUrl.hash = requestedProject.id;
  history.replaceState(history.state, '', projectUrl);
  requestedProject.scrollIntoView();
}

function setupPreview(card) {
  const video = card.querySelector('video');
  const button = card.querySelector('.preview-toggle');
  const name = card.querySelector('h3').textContent;
  let visible = false;
  let enabled = motion.matches && !navigator.connection?.saveData;

  function showState() {
    button.classList.toggle('playing', !video.paused);
    const action = video.paused ? 'Reproduzir' : 'Pausar';
    button.setAttribute('aria-label', action + ' prévia de ' + name);
  }
  function updatePreview() {
    if (!visible || !enabled || document.hidden) {
      video.pause();
    } else if (video.paused) {
      video.play().catch(showState);
    }
  }

  video.addEventListener('play', showState);
  video.addEventListener('pause', showState);
  video.addEventListener('error', () => { button.hidden = true; });
  button.hidden = false;
  button.addEventListener('click', () => {
    enabled = video.paused;
    updatePreview();
  });
  motion.addEventListener('change', () => {
    enabled = motion.matches && !navigator.connection?.saveData;
    updatePreview();
  });
  document.addEventListener('visibilitychange', updatePreview);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45;
    updatePreview();
  }, {threshold: .45}).observe(video);
}
document.querySelectorAll('.feature-card').forEach(setupPreview);

const projects = sequence('.gallery', true);
const processSteps = sequence('.process', false);
const sections = [...document.querySelectorAll('#nav a, header .talk')].map(link => ({
  link, section: $(link.hash)
}));
let selected;
function update() {
  const marker = innerHeight * .42;
  const active = sections.find(({section}) => {
    const rect = section.getBoundingClientRect();
    return rect.top <= marker && rect.bottom > marker;
  });
  if (active !== selected) {
    selected?.link.removeAttribute('aria-current');
    active?.link.setAttribute('aria-current', 'location');
    selected = active;
  }
  projects();
  processSteps();
}
addEventListener('scroll', update, {passive:true});
addEventListener('resize', update);
update();

function intro() {
  // O tempo de carregamento já conta para o limite da abertura.
  const duration = 900;
  const elapsed = performance.now();
  if (elapsed > duration / 2) return;
  const layer = $('#intro');
  const canvas = layer.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  layer.style.setProperty('--elapsed', elapsed + 'ms');
  layer.hidden = false;
  const w = canvas.width = innerWidth;
  const h = canvas.height = innerHeight;
  const metal = ctx.createLinearGradient(0,h*.42,0,h*.64);
  ['#06121c','#ededed','#00abf0','#b1c2cd','#ededed','#081b29','#00abf0','#112e42','#ededed'].forEach((color,i) => metal.addColorStop(i/8,color));
  const drops = Array.from({length:Math.min(550, Math.round(w * .55))}, () => [Math.random()-.5,Math.random(),Math.random()*3]);
  // Não dependa do próximo quadro para encerrar a abertura em telas lentas.
  const timeout = setTimeout(() => { layer.hidden = true; }, Math.max(0, duration - performance.now()));
  function draw(now) {
    if (layer.hidden) return;
    const progress = now / duration;
    if (progress >= 1 || scrollY > 10 || !motion.matches) {
      clearTimeout(timeout);
      layer.hidden = true;
      return;
    }
    const t = progress * 2.5;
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
    const fraction = Math.min(1,(now-710)/520);
    if (fraction >= 0) values.forEach((el,i)=>el.textContent=Math.round(targets[i]*fraction));
    if (fraction < 1) requestAnimationFrame(count);
  }
  requestAnimationFrame(count);
}
if (motion.matches && !location.hash && !scrollY && !navigator.connection?.saveData) intro();
