// Cubic Bézier curves joined at the two flowerside hovering points.
function ease(t) {
  return (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t)))) / 2;
}
function curve(a,b,c,d,t) {
  const u = 1-t;
  return u*u*u*a + 3*u*t*(u*b+t*c) + t*t*t*d;
}
function pose(seconds) {
  const p = (Math.max(0,seconds-.82) + 10.15) % 12;
  const phase = p * Math.PI / 6;
  // Ease at the petals only. The three lower arcs share tangents.
  const s = 3 * ease((p-4.8)/7.2);
  let x,y;
  if (p < 4.8) {
    const t = ease(p/4.8);
    x = curve(-8,-61,82,22,t);
    y = curve(-19,-91,-96,-17,t);
  } else if (s < 1) {
    x = curve(22,87,83,49,s);
    y = curve(-17,-66,10,31,s);
  } else if (s < 2) {
    x = curve(49,15,-36,-60,s-1);
    y = curve(31,52,47,19,s-1);
  } else {
    x = curve(-60,-84,-56,-8,s-2);
    y = curve(19,-9,-57,-19,s-2);
  }
  const face = 1-2*ease((p-2.35)/.42)+2*ease((p-9.15)/.42);
  return {x:x+1.3*Math.sin(phase*4),y:y+2*Math.sin(phase*7),
    angle:face*(13+10*Math.cos(phase*2)+3*Math.sin(phase*6)),
    face, sway:3.8*Math.sin(seconds*Math.PI/3),
    bloom:ease(seconds/1.1),appear:ease((seconds-.82)/1.1)};
}
function animateGarden(root) {
  const bee=root.querySelector('.bee'), flower=root.querySelector('.flower');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame, start=performance.now();
  function draw(now) {
    cancelAnimationFrame(frame);
    if (reduced.matches) {
      bee.removeAttribute('style');
      flower.removeAttribute('style');
      return;
    }
    const a=pose(1.35+(now-start)/1000);
    flower.style.opacity=a.bloom;
    flower.style.transform='rotate('+a.sway+'deg) scale('+(.86+.14*a.bloom)+')';
    bee.style.opacity=a.appear;
    bee.style.transform='translate('+a.x+'px,'+a.y+'px) rotate('+a.angle+'deg) scaleX('+a.face+')';
    frame=requestAnimationFrame(draw);
  }
  const restart=()=>{start=performance.now();draw(start)};
  reduced.addEventListener('change',restart);
  restart();
  return ()=>{cancelAnimationFrame(frame);reduced.removeEventListener('change',restart)};
}
