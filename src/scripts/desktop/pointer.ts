export function bindPointerControls(panel: HTMLElement, bar: HTMLElement, cancelMotion: () => void) {
  panel.querySelectorAll<HTMLElement>('[data-edge]').forEach(handle => {
    const edge = handle.dataset.edge!;
    handle.onpointerdown = start => {
      if (!start.isPrimary || start.button !== 0 || panel.classList.contains('full')) return;
      start.preventDefault();
      cancelMotion();
      const box = panel.getBoundingClientRect();
      const desktop = panel.parentElement!.getBoundingClientRect();
      const minWidth = Math.min(box.width, panel.id === 'clock' ? 204 : 248);
      const minHeight = Math.min(box.height, 200);
      handle.setPointerCapture(start.pointerId);
      handle.onpointermove = e => {
        if (!handle.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - start.clientX;
        const dy = e.clientY - start.clientY;
        // Keep the opposite edge fixed while resizing.
        const left = edge.includes('w') ? Math.max(0, Math.min(box.left + dx, box.right - minWidth)) : box.left;
        const top = edge.includes('n') ? Math.max(0, Math.min(box.top + dy, box.bottom - minHeight)) : box.top;
        const right = edge.includes('e') ? Math.min(desktop.right, Math.max(box.right + dx, left + minWidth)) : box.right;
        const bottom = edge.includes('s') ? Math.min(desktop.bottom, Math.max(box.bottom + dy, top + minHeight)) : box.bottom;
        panel.style.setProperty('--x', left + 'px');
        panel.style.setProperty('--y', top + 'px');
        panel.classList.add('resized');
        panel.style.setProperty('--w', (right - left) + 'px');
        panel.style.setProperty('--h', (bottom - top) + 'px');
      };
    };
    handle.onlostpointercapture = () => { handle.onpointermove = null; };
  });

  let dx = 0, dy = 0;
  bar.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0 || panel.classList.contains('full')
      || (e.target as Element).closest('button')) return;
    cancelMotion();
    const rect = panel.getBoundingClientRect();
    dx = e.clientX - rect.left;
    dy = e.clientY - rect.top;
    bar.setPointerCapture(e.pointerId);
  };
  bar.onpointermove = e => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    panel.style.setProperty('--x', (e.clientX - dx) + 'px');
    panel.style.setProperty('--y', (e.clientY - dy) + 'px');
  };
}
