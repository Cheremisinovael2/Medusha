const select = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = select('.medusha');
// Do not flash a full-screen overlay on a warm cache or after a user action.
async function openHome() {
  const critical = [...document.querySelectorAll('img[data-critical]')];
  let timeout, loader;
  const deadline = new Promise(resolve => { timeout = setTimeout(resolve, 1500); });
  const ready = critical.map(img => Promise.race([img.decode(), deadline]));
  const show = setTimeout(() => {
    if (critical.every(img => img.complete) || window.scrollY ||
        document.activeElement !== document.body || document.querySelector('dialog[open], details[open], aside:not([hidden])')) return;
    root.querySelectorAll('[data-src]').forEach(img => { img.src = img.dataset.src; });
    root.hidden = false;
    document.body.classList.add('loading');
    loader = createLoader(root).waitFor(ready);
  }, 180);
  try {
    await Promise.allSettled(ready);
    clearTimeout(show);
    if (loader) await loader;
  } finally {
    clearTimeout(timeout);
    root.hidden = true;
    document.body.classList.remove('loading');
  }
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('show');
      reveal.unobserve(entry.target);
    }
  }, {threshold:0.08});
  document.querySelectorAll('[data-up]').forEach(node => reveal.observe(node));
}
openHome();

const vision = select('#vision');
const topics = [...vision.querySelectorAll('.slides article')];
const photos = [...vision.querySelectorAll('.clover img')];
const pin = vision.querySelector('.pin');
const mask = select('#leaf path');
let rotation = 0;
let frame;
function rotateMask(target) {
  if (target === rotation && !frame) return;
  cancelAnimationFrame(frame);
  // A quarter turn has the same silhouette. On small screens just crossfade.
  if (reduced.matches || matchMedia('(max-width: 760px)').matches) {
    mask.setAttribute('transform', 'translate(.5 .5) rotate(45) scale(.002051) translate(-239.52 -236.49)');
    rotation = target;
    frame = null;
    return;
  }
  const from = rotation;
  const start = performance.now();
  function turn(time) {
    const t = reduced.matches ? 1 : Math.min(1, Math.max(0, time - start) / 480);
    rotation = from + (target - from) * (1 - Math.cos(Math.PI * t)) / 2;
    mask.setAttribute('transform', 'translate(.5 .5) rotate(' + (45 + rotation) + ') scale(.002051) translate(-239.52 -236.49)');
    frame = t < 1 ? requestAnimationFrame(turn) : null;
  }
  turn(start);
}
let current = -1;
function updateVision() {
  const box = vision.getBoundingClientRect();
  const travel = Math.max(1, box.height - pin.offsetHeight);
  const step = Math.max(0, Math.min(topics.length - 1, Math.floor(-box.top / travel * topics.length)));
  if (step === current) return;
  current = step;
  topics.forEach((topic,index) => topic.setAttribute('aria-hidden',index !== step));
  photos.forEach((photo, index) => photo.setAttribute('aria-hidden', index !== step));
  rotateMask(step * 90);
}
let pending = false;
function scheduleVision() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => { pending = false; updateVision(); });
}
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) {
    scheduleVision();
    addEventListener('scroll', scheduleVision, {passive:true});
    addEventListener('resize', scheduleVision);
  } else {
    removeEventListener('scroll', scheduleVision);
    removeEventListener('resize', scheduleVision);
  }
}, {rootMargin:'200px'}).observe(vision);
updateVision();

document.querySelectorAll('#faq button').forEach(button => {
  button.onclick = () => {
    const open = button.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('#faq button').forEach(item => item.setAttribute('aria-expanded',item === button && !open));
  };
});

const rail = select('.rail');
let sliding = false;
async function slide(next) {
  if (sliding) return;
  sliding = true;
  const distance = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  if (next) rail.append(rail.firstElementChild.cloneNode(true));
  else rail.prepend(rail.lastElementChild);
  const frames = ['translateX(0)','translateX(-'+distance+'px)'];
  const animation = rail.animate({transform:next ? frames : frames.reverse()},
    {duration:reduced.matches ? 0 : 320,easing:'cubic-bezier(.45,0,.2,1)'});
  await animation.finished;
  if (next) {
    rail.lastElementChild.remove();
    rail.append(rail.firstElementChild);
  }
  sliding = false;
}
select('.carousel button').onclick = () => slide(false);
select('.carousel button:last-child').onclick = () => slide(true);
const dialog = select('dialog');
select('#cart').onclick = () => dialog.showModal();
select('dialog a').onclick = () => dialog.close();

