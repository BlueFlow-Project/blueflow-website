// Keep dragging independent of media timeupdates and preserve the viewer's pause state.
export function bindTimeline(film, seek, {preview, committed, failed}) {
  let dragging = false, resume = false;
  function commit() {
    const target = Math.max(0, Math.min(Number(seek.value), Number(seek.max)));
    film.currentTime = target;
    dragging = false;
    const shouldResume = resume;
    resume = false;
    committed();
    if (shouldResume) film.play().catch(failed);
  }
  seek.addEventListener('pointerdown', () => {
    dragging = true;
    resume = !film.paused;
    if (resume) film.pause();
  });
  seek.addEventListener('input', () => {
    preview(Number(seek.value));
    if (!dragging) commit();
  });
  seek.addEventListener('change', commit);
  seek.addEventListener('pointerup', () => { if (dragging) commit(); });
  seek.addEventListener('pointercancel', () => {
    dragging = false;
    const shouldResume = resume;
    resume = false;
    committed();
    if (shouldResume) film.play().catch(failed);
  });
  return {isDragging: () => dragging};
}
