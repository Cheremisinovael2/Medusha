function createLoader(root) {
  const stop = animateGarden(root);
  const bar = root.querySelector('[role=progressbar]');
  let value = 0;
  function progress(fraction) {
    if (!Number.isFinite(fraction)) return;
    value = Math.max(value, Math.min(1, fraction));
    bar.setAttribute('aria-valuenow', Math.round(value * 100));
    bar.firstElementChild.style.width = value * 100 + '%';
  }
  async function waitFor(resources) {
    let count = 0;
    const results = await Promise.allSettled(resources.map(resource =>
      Promise.resolve(resource).finally(() => progress(++count / resources.length))
    ));
    progress(1);
    const settle = async element => {
      void element.offsetWidth;
      await Promise.allSettled(element.getAnimations().map(a => a.finished));
    };
    await settle(bar.firstElementChild);
    root.classList.add('done');
    await settle(root);
    root.hidden = true;
    stop();
    return results;
  }
  return {progress, waitFor};
}
