// The Last Lantern — characters: Nara and Bram, drawn in code.
// Both read by silhouette: Nara small, teal coat, red scarf, lamp in hand;
// Bram tall, grey beard, navy keeper's coat, brass buttons.
import { FLOOR_Y } from './state.js';

const NARA_HEIGHT = 118;
const BRAM_HEIGHT = 168;

// Nara walks with a simple two-leg swing; stepPhase advances while moving.
export function drawNara(ctx, x, facing, walking, stepPhase, holdingLamp) {
  ctx.save();
  ctx.translate(x, FLOOR_Y);
  ctx.scale(facing, 1);
  const bob = walking ? Math.abs(Math.sin(stepPhase)) * 3 : 0;
  const legSwing = walking ? Math.sin(stepPhase) * 12 : 0;
  ctx.translate(0, -bob);
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Boots and legs
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -52);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Teal coat
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.quadraticCurveTo(-20, -56, -14, -50);
  ctx.lineTo(14, -50);
  ctx.quadraticCurveTo(20, -56, 16, -96);
  ctx.quadraticCurveTo(0, -104, -16, -96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(-2, -96, 4, 44);
  // Red scarf, fluttering
  ctx.fillStyle = '#b3372e';
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.quadraticCurveTo(0, -88, 12, -96);
  ctx.lineTo(10, -86);
  ctx.quadraticCurveTo(0, -80, -12, -86);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -90);
  ctx.quadraticCurveTo(22, -84 + Math.sin(stepPhase * 2) * 2, 26, -76);
  ctx.lineTo(20, -72);
  ctx.quadraticCurveTo(12, -80, 6, -84);
  ctx.closePath();
  ctx.fill();
  // Arms: one carries a small hand-lamp when the lamp is dark
  ctx.strokeStyle = '#2e6b6b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -88);
  ctx.lineTo(-22, -62);
  ctx.moveTo(12, -88);
  ctx.lineTo(holdingLamp ? 24 : 20, -66);
  ctx.stroke();
  if (holdingLamp) {
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath();
    ctx.arc(28, -60, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 220, 130, 0.35)';
    ctx.beginPath();
    ctx.arc(28, -60, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head: dark hair, warm skin, determined eyes
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -112, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(0, -116, 13, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(13, -104, 8, -110);
  ctx.quadraticCurveTo(0, -114, -8, -110);
  ctx.quadraticCurveTo(-13, -104, -13, -116);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(6, -112, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Bram stands by the window, lantern at his feet, watching the sea.
export function drawBram(ctx, x, time) {
  const sway = Math.sin(time * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Navy keeper's coat, long
  ctx.fillStyle = '#26324e';
  ctx.beginPath();
  ctx.moveTo(-24, -150);
  ctx.quadraticCurveTo(-30, -70, -22, -6);
  ctx.lineTo(22, -6);
  ctx.quadraticCurveTo(30, -70, 24, -150);
  ctx.quadraticCurveTo(0, -162, -24, -150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8b25a';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -128 + i * 22, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms folded, one hand on his beard
  ctx.strokeStyle = '#26324e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-20, -140);
  ctx.quadraticCurveTo(-28, -110, -8, -100);
  ctx.moveTo(20, -140);
  ctx.quadraticCurveTo(26, -112, 10, -102);
  ctx.stroke();
  // Grey beard and weathered face
  ctx.fillStyle = '#e0b98a';
  ctx.beginPath();
  ctx.arc(0, -168, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c8c8';
  ctx.beginPath();
  ctx.moveTo(-14, -160);
  ctx.quadraticCurveTo(-16, -132, 0, -128);
  ctx.quadraticCurveTo(16, -132, 14, -160);
  ctx.quadraticCurveTo(0, -152, -14, -160);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8c8c8';
  ctx.beginPath();
  ctx.arc(0, -180, 16, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  // Keeper's cap
  ctx.fillStyle = '#1c2440';
  ctx.beginPath();
  ctx.arc(0, -180, 17, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-17, -182, 34, 5);
  ctx.fillStyle = '#d8b25a';
  ctx.fillRect(-17, -178, 34, 2);
  // Eyes under bushy brows
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(-6, -168, 1.8, 0, Math.PI * 2);
  ctx.arc(6, -168, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // Small lantern glowing at his feet
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(34, -14, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 130, 0.3)';
  ctx.beginPath();
  ctx.arc(34, -14, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export { NARA_HEIGHT, BRAM_HEIGHT };
