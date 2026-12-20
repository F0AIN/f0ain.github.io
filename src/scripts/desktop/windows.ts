import { bindPointerControls } from './pointer';

export function initDesktop() {
  // Suppress native link and image dragging only inside this desktop.
  document.querySelector('main')!.addEventListener('dragstart', event => event.preventDefault());
  let layer = 0;
  document.querySelectorAll<HTMLElement>('#desktop .window').forEach(panel => {
    function activate() {
      panel.style.zIndex = String(++layer);
    }
    panel.addEventListener('pointerdown', activate);
    panel.addEventListener('focusin', activate);
    const bar = panel.querySelector('header')!;
    const maximize = panel.querySelector<HTMLButtonElement>('.maximize')!;
    const task = document.querySelector<HTMLButtonElement>(`[aria-controls=${panel.id}]`)!;
    const menu = document.getElementById('launcher')!;
    const minimize = panel.querySelector<HTMLButtonElement>('.minimize')!;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let motion: Animation | undefined;

    // The desktop starts at the viewport origin. Animate between measured bounds
    // so a dragged window returns to its own position.
    function moveBetween(from: DOMRect, to: DOMRect, shrinking = false) {
      motion?.cancel();
      if (reducedMotion.matches) {
        panel.hidden = shrinking;
        return;
      }
      const { width, height } = panel.getBoundingClientRect();
      const frame = (rect: DOMRect) => ({
        transform: `translate(${rect.x}px, ${rect.y}px) scale(${rect.width / width}, ${rect.height / height})`,
      });
      motion = panel.animate([frame(from), frame(to)], {
        duration: 240, easing: 'cubic-bezier(.22,.75,.25,1)',
      });
      if (shrinking) motion.onfinish = () => {
        if (panel.inert) panel.hidden = true;
      };
    }

    function setSize(full: boolean) {
      panel.classList.toggle('full', full);
      maximize.textContent = full ? '❐' : '□';
      maximize.setAttribute('aria-label', full ? '元に戻す' : '最大化');
    }
    function toggleSize() {
      const from = panel.getBoundingClientRect();
      motion?.cancel();
      setSize(!panel.classList.contains('full'));
      moveBetween(from, panel.getBoundingClientRect());
    }
    maximize.onclick = toggleSize;
    bar.ondblclick = e => {
      if (!(e.target as Element).closest('button')) toggleSize();
    };

    function minimizeWindow() {
      task.setAttribute('aria-expanded', 'false');
      task.focus();
      panel.inert = true;
      moveBetween(panel.getBoundingClientRect(), task.getBoundingClientRect(), true);
    }
    minimize.onclick = minimizeWindow;
    panel.querySelector<HTMLButtonElement>('.close')!.onclick = () => {
      motion?.cancel();
      panel.hidden = task.hidden = true;
      task.setAttribute('aria-expanded', 'false');
      panel.style.removeProperty('--x');
      panel.style.removeProperty('--y');
      panel.classList.remove('resized');
      panel.style.removeProperty('--w');
      panel.style.removeProperty('--h');
      setSize(false);
      document.querySelector<HTMLButtonElement>('[popovertarget]')!.focus();
    };
    function showWindow() {
      activate();
      menu.hidePopover();
      const from = panel.hidden ? task.getBoundingClientRect() : panel.getBoundingClientRect();
      const restoring = panel.inert;
      motion?.cancel();
      task.hidden = panel.hidden = panel.inert = false;
      task.setAttribute('aria-expanded', 'true');
      if (restoring) moveBetween(from, panel.getBoundingClientRect());
      minimize.focus();
    }
    task.onclick = () => panel.inert ? showWindow() : minimizeWindow();
    document.getElementById('open-' + panel.id)!.onclick = showWindow;

    bindPointerControls(panel, bar, () => motion?.cancel());
  });
}
