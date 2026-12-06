// The Last Lantern — input: mouse hover and clicks, keyboard shortcuts.
// Clicking a hotspot sends Nara walking there; the action fires the moment
// she arrives, so a click always answers at once.
import { hotspotAt } from './scene.js';
import { slotAt } from './inventory.js';

export function createUi() {
  return {
    mouse: { x: 0, y: 0 },
    hovered: null,
    hoveredSlot: null,
    dialogueLine: '',
    dialogueSpeaker: '',
    dialogueUntil: 0,
  };
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, hooks) {
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    hooks.onMove(point);
  });
  canvas.addEventListener('mouseleave', () => {
    hooks.onMove(null);
  });
  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    hooks.onClick(point);
  });
  window.addEventListener('keydown', (event) => {
    hooks.onKey(event.key);
  });
}

export function pointHitsHotspot(point) {
  return hotspotAt(point.x, point.y);
}

export function pointHitsSlot(state, point) {
  return slotAt(state, point.x, point.y);
}
