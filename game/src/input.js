import { FIELD } from './config.js';

// Pointer positions are converted to the fixed logical field.
export function createInput(canvas, gesture) {
  const keys = new Set();
  let actions = [];
  window.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Escape',
      'ShiftLeft', 'ShiftRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyM', 'KeyR'].includes(e.code)) {
      e.preventDefault(); gesture(); keys.add(e.code);
      if (!e.repeat && ['Space', 'Escape', 'KeyP', 'KeyM', 'KeyR'].includes(e.code))
        actions.push({ type: e.code });
    }
  });
  window.addEventListener('keyup', e => keys.delete(e.code));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('pointerdown', e => {
    gesture();
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    actions.push({ type: 'click',
      x: (e.clientX - rect.left - (rect.width - FIELD.width * scale) / 2) / scale,
      y: (e.clientY - rect.top - (rect.height - FIELD.height * scale) / 2) / scale });
  });
  return {
    control: () => ({
      x: (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0),
      y: (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0),
      boost: keys.has('ShiftLeft') || keys.has('ShiftRight')
    }),
    take: () => { const result = actions; actions = []; return result; }
  };
}
