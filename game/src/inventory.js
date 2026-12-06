// The Last Lantern — inventory: the strip along the bottom of the screen.
// Items are drawn, not images: a brass key, an oil can, a folded cloth.
import { ITEM_CLOTH, ITEM_KEY, ITEM_NAMES, ITEM_OIL } from './state.js';

export const STRIP_Y = 648;
export const STRIP_HEIGHT = 72;
export const SLOT_SIZE = 56;
export const SLOT_GAP = 12;

export function inventorySlots(state) {
  const slots = [];
  const startX = 150;
  for (let i = 0; i < state.inventory.length; i += 1) {
    slots.push({
      item: state.inventory[i],
      x: startX + i * (SLOT_SIZE + SLOT_GAP),
      y: STRIP_Y + 8,
      size: SLOT_SIZE,
    });
  }
  return slots;
}

export function slotAt(state, x, y) {
  for (const slot of inventorySlots(state)) {
    if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) return slot;
  }
  return null;
}

export function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, STRIP_Y, 1280, STRIP_HEIGHT);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(0, STRIP_Y, 1280, 3);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 24, STRIP_Y + 36);
  const slots = inventorySlots(state);
  for (const slot of slots) {
    const selected = state.selectedItem === slot.item;
    ctx.fillStyle = selected ? '#5a3d16' : '#171008';
    ctx.strokeStyle = selected ? '#ffd76a' : '#7a5c33';
    ctx.lineWidth = selected ? 3 : 2;
    roundRect(ctx, slot.x, slot.y, slot.size, slot.size, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, slot.item, slot.x + slot.size / 2, slot.y + slot.size / 2 - 6);
    ctx.fillStyle = selected ? '#ffe9a8' : '#d8c49a';
    ctx.font = '10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_NAMES[slot.item], slot.x + slot.size / 2, slot.y + slot.size - 8);
  }
  ctx.fillStyle = '#8a6f4d';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.selectedItem
    ? `${ITEM_NAMES[state.selectedItem]} — click a hotspot to use it, or click it again to put it away.`
    : 'Click an object to pick it up, then click where it belongs.';
  ctx.fillText(hint, 1256, STRIP_Y + 36);
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Each item is a tiny painted pictogram, drawn with canvas paths.
export function drawItemIcon(ctx, item, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.5;
  if (item === ITEM_KEY) {
    ctx.strokeStyle = '#e8c15a';
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(-8, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-8, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#241a12';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(11, 0);
    ctx.lineTo(11, 6);
    ctx.moveTo(16, 0);
    ctx.lineTo(16, 6);
    ctx.stroke();
  } else if (item === ITEM_OIL) {
    ctx.fillStyle = '#7d8a99';
    ctx.strokeStyle = '#3d4753';
    ctx.beginPath();
    ctx.moveTo(-14, 8);
    ctx.lineTo(-14, -4);
    ctx.quadraticCurveTo(-14, -12, -6, -12);
    ctx.lineTo(6, -12);
    ctx.quadraticCurveTo(14, -12, 14, -4);
    ctx.lineTo(14, 8);
    ctx.quadraticCurveTo(14, 12, 8, 12);
    ctx.lineTo(-8, 12);
    ctx.quadraticCurveTo(-14, 12, -14, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#3d4753';
    ctx.beginPath();
    ctx.moveTo(10, -10);
    ctx.lineTo(18, -16);
    ctx.stroke();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (item === ITEM_CLOTH) {
    ctx.fillStyle = '#e8e2d2';
    ctx.strokeStyle = '#9a8f78';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(14, -8);
    ctx.lineTo(10, 10);
    ctx.lineTo(-10, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(14, -8);
    ctx.moveTo(-12, 0);
    ctx.lineTo(12, 0);
    ctx.stroke();
    ctx.fillStyle = '#7fa8c9';
    ctx.beginPath();
    ctx.arc(0, 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
