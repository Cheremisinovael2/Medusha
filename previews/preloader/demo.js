const root=document.querySelector('.medusha');
const garden=root.querySelector('.garden');
root.classList.add('demo');
function replay(){
  const loader=createLoader(root);
  const start=performance.now();
  function tick(now){
    const t=Math.max(0,(now-start)/1000);
    loader.progress(ease(t/12.3));
    garden.style.opacity=1-ease((t-12.6)/.85);
    if(t<13.5) requestAnimationFrame(tick);
    else loader.waitFor([]).then(()=>{
      root.classList.remove('done');
      root.hidden=false;
      replay();
    });
  }
  requestAnimationFrame(tick);
}
replay();
