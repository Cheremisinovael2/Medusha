const select = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = select('.medusha');
const loader = createLoader(root);
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function openHome() {
  const critical = document.querySelectorAll('img[data-critical]');
  const resources = [
    document.fonts.ready,
    ...Array.from(critical, image => image.decode())
  ];
  // The bee starts at 820 ms and reaches full opacity at 1920 ms.
  if (!reduced.matches) resources.push(delay(2800));

  let timeout;
  const deadline = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error('Загрузка заняла больше 8 секунд')), 8000);
  });
  try {
    await loader.waitFor(resources.map(task => Promise.race([task, deadline])));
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
  cancelAnimationFrame(frame);
  const from = rotation;
  const start = performance.now();
  function turn(time) {
    const t = reduced.matches ? 1 : Math.min(1, Math.max(0, time - start) / 1050);
    rotation = from + (target - from) * (1 - Math.cos(Math.PI * t)) / 2;
    mask.setAttribute('transform', 'translate(.5 .5) rotate(' + (45 + rotation) + ') scale(.002051) translate(-239.52 -236.49)');
    if (t < 1) frame = requestAnimationFrame(turn);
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
addEventListener('scroll',updateVision,{passive:true});
addEventListener('resize',updateVision);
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
    {duration:reduced.matches ? 0 : 650,easing:'cubic-bezier(.45,0,.2,1)'});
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

