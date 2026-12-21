function createLoader(root) {
  const stop = animateGarden(root);
  const bar = root.querySelector('[role=progressbar]');
  let value = 0;
  function progress(fraction) {
    if (!Number.isFinite(fraction)) return;
    value = Math.max(value, Math.min(1, fraction));
    bar.setAttribute('aria-valuenow', Math.round(value * 100));
    bar.firstElementChild.style.transform = 'scaleX(' + value + ')';
  }
  async function waitFor(resources) {
    let count = 0;
    const results = await Promise.allSettled(resources.map(resource =>
      Promise.resolve(resource).finally(() => progress(++count / resources.length))
    ));
    progress(1);
    stop();
    root.classList.add('done');
    await Promise.allSettled(root.getAnimations().map(a => a.finished));
    root.hidden = true;
    return results;
  }
  return {progress, waitFor};
}
