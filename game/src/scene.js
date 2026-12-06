// The Last Lantern — scene: the lamp room, painted in code.
// One room, one focal point: the great lamp at the centre, sea and storm
// behind arched windows, wood floor below, Bram by the left window.
import { FLOOR_Y } from './state.js';
import { drawBram, drawNara } from './characters.js';

export const HOTSPOTS = [
  { id: 'lamp', label: 'The great lamp', kind: 'circle', x: 640, y: 292, r: 102, standX: 640 },
  { id: 'cabinet', label: 'Oil cabinet', kind: 'rect', x: 104, y: 384, w: 158, h: 182, standX: 300 },
  { id: 'crank', label: 'Crank wheel', kind: 'circle', x: 1148, y: 498, r: 58, standX: 1040 },
  { id: 'bram', label: 'Bram', kind: 'rect', x: 356, y: 398, w: 88, h: 168, standX: 486 },
];

const WINDOWS = [
  { x: 56, y: 122, w: 236, h: 300 },
  { x: 988, y: 122, w: 236, h: 300 },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i -= 1) {
    const h = HOTSPOTS[i];
    if (h.kind === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

function lerpColor(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v[i]) * t));
}

function css(rgb) {
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

export function drawScene(ctx, state, ui) {
  drawSkyAndSea(ctx, state);
  drawWallsAndFloor(ctx, state);
  drawWindows(ctx, state);
  drawCabinet(ctx, state);
  drawCrank(ctx, state);
  drawGreatLamp(ctx, state);
  drawBeam(ctx, state);
  drawHotspotHints(ctx, state, ui);
  drawBram(ctx, 400, state.time);
  const nara = state.nara;
  drawNara(ctx, nara.x, nara.facing, nara.walking, nara.stepPhase, !state.lampLit);
  drawDialogueBanner(ctx, state, ui);
  drawEndingOverlay(ctx, state);
}

function drawSkyAndSea(ctx, state) {
  // Dusk sky seen through the windows, storm clouds rolling.
  const sky = ctx.createLinearGradient(0, 0, 0, 460);
  sky.addColorStop(0, '#2c2a4a');
  sky.addColorStop(0.45, '#6b4a63');
  sky.addColorStop(0.75, '#c97e4e');
  sky.addColorStop(1, '#e8a85c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 460);
  // Low sun, half drowned in cloud
  ctx.fillStyle = 'rgba(255, 190, 110, 0.85)';
  ctx.beginPath();
  ctx.arc(1060, 380, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 190, 110, 0.25)';
  ctx.beginPath();
  ctx.arc(1060, 380, 62, 0, Math.PI * 2);
  ctx.fill();
  // Storm clouds
  ctx.fillStyle = 'rgba(38, 32, 58, 0.85)';
  for (let i = 0; i < 7; i += 1) {
    const cx = ((i * 211 + state.time * 6) % 1400) - 60;
    const cy = 60 + (i % 3) * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 150, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 90, cy + 12, 110, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea, dark teal with white-capped waves
  ctx.fillStyle = '#16323e';
  ctx.fillRect(0, 380, 1280, 80);
  ctx.strokeStyle = 'rgba(220, 235, 240, 0.5)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 16) {
      const y = 392 + row * 18 + Math.sin(x * 0.02 + state.time * 1.4 + row * 2) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // The ship, small against the storm, heading for the rocks
  const shipX = 1010 + Math.sin(state.time * 0.3) * 8;
  const shipY = 402 + Math.sin(state.time * 1.1) * 2;
  ctx.fillStyle = '#0d1a24';
  ctx.beginPath();
  ctx.moveTo(shipX - 34, shipY);
  ctx.lineTo(shipX + 34, shipY);
  ctx.lineTo(shipX + 24, shipY + 12);
  ctx.lineTo(shipX - 24, shipY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(shipX - 4, shipY - 26, 3, 26);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.arc(shipX + 2, shipY - 28, 3, 0, Math.PI * 2);
  ctx.fill();
  // Rocks, black teeth in the water
  ctx.fillStyle = '#0a1218';
  ctx.beginPath();
  ctx.moveTo(1180, 440);
  ctx.lineTo(1210, 392);
  ctx.lineTo(1236, 440);
  ctx.closePath();
  ctx.fill();
}

function drawWallsAndFloor(ctx, state) {
  // Interior wall above the windows' lower edge: warm plaster, then wood.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(0, 0, 1280, 122);
  ctx.fillStyle = '#5d4229';
  ctx.fillRect(0, 422, 1280, 144);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 440; y < 566; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Wooden floor with plank seams and a worn rug
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, 648);
  floor.addColorStop(0, '#6b4a2c');
  floor.addColorStop(1, '#4a3018');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, 1280, 82);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < 1280; x += 92) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 24, 648);
    ctx.stroke();
  }
  ctx.fillStyle = '#7d2e2e';
  ctx.beginPath();
  ctx.ellipse(640, 612, 220, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8b25a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(640, 612, 200, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Lightning flash, rare and brief
  const flashPhase = state.time % 11;
  if (flashPhase < 0.12) {
    ctx.fillStyle = `rgba(220, 230, 255, ${0.25 * (1 - flashPhase / 0.12)})`;
    ctx.fillRect(0, 0, 1280, 460);
  }
}

function drawWindows(ctx, state) {
  for (const win of WINDOWS) {
    // Rain streaks inside the window, clipped to the arch
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(win.x, win.y + win.h);
    ctx.lineTo(win.x, win.y + 40);
    ctx.quadraticCurveTo(win.x + win.w / 2, win.y - 40, win.x + win.w, win.y + 40);
    ctx.lineTo(win.x + win.w, win.y + win.h);
    ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = 'rgba(200, 220, 240, 0.35)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i += 1) {
      const rx = win.x + ((i * 47 + state.time * 160) % win.w);
      const ry = win.y + ((i * 89 + state.time * 320) % win.h);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
    ctx.restore();
    // Stone arch frame and mullions
    ctx.strokeStyle = '#8a6f4d';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(win.x, win.y + win.h);
    ctx.lineTo(win.x, win.y + 40);
    ctx.quadraticCurveTo(win.x + win.w / 2, win.y - 40, win.x + win.w, win.y + 40);
    ctx.lineTo(win.x + win.w, win.y + win.h);
    ctx.stroke();
    ctx.strokeStyle = '#6b543a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(win.x + win.w / 2, win.y);
    ctx.lineTo(win.x + win.w / 2, win.y + win.h);
    ctx.moveTo(win.x, win.y + win.h / 2);
    ctx.lineTo(win.x + win.w, win.y + win.h / 2);
    ctx.stroke();
  }
}

function drawCabinet(ctx, state) {
  const x = 104;
  const y = 384;
  const w = 158;
  const h = 182;
  ctx.save();
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = '#5d4229';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
  // Glass door: the cloth shows inside once the cabinet is open
  ctx.fillStyle = 'rgba(180, 200, 220, 0.18)';
  ctx.fillRect(x + 10, y + 12, w - 20, h - 24);
  if (state.cabinetUnlocked && !state.hasCloth) {
    ctx.fillStyle = '#e8e2d2';
    ctx.fillRect(x + 30, y + 60, 98, 60);
  }
  if (state.cabinetUnlocked) {
    ctx.fillStyle = '#2c1e10';
    ctx.fillRect(x + w - 16, y + 20, 10, h - 40);
  }
  // Brass lock, or an open hasp
  ctx.fillStyle = state.cabinetUnlocked ? '#8a6f4d' : '#e8c15a';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h / 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL CABINET', x + w / 2, y - 14);
  ctx.restore();
}

function drawCrank(ctx, state) {
  const cx = 1148;
  const cy = 498;
  ctx.save();
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(cx - 70, cy - 70, 140, 140);
  ctx.strokeStyle = '#2c1e10';
  ctx.lineWidth = 3;
  ctx.strokeRect(cx - 70, cy - 70, 140, 140);
  // Chain up to the lamp's clockwork
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 4;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(cx, cy - 70);
  ctx.lineTo(cx - 200, 340);
  ctx.stroke();
  ctx.setLineDash([]);
  // The wheel itself, spokes turning with each crank
  const angle = state.crankTurns * 0.9 + Math.sin(state.time * 0.4) * 0.02;
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
    ctx.stroke();
  }
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CRANK WHEEL', cx, cy + 88);
}

function drawGreatLamp(ctx, state) {
  const cx = 640;
  const cy = 292;
  ctx.save();
  // Brass pedestal and housing
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(cx - 70, cy + 96, 140, 22);
  ctx.fillStyle = '#6b4f22';
  ctx.beginPath();
  ctx.moveTo(cx - 46, cy + 96);
  ctx.lineTo(cx - 30, cy + 40);
  ctx.lineTo(cx + 30, cy + 40);
  ctx.lineTo(cx + 46, cy + 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6f2e';
  ctx.fillRect(cx - 88, cy - 84, 176, 16);
  ctx.fillStyle = '#5d4229';
  ctx.beginPath();
  ctx.moveTo(cx - 60, cy - 84);
  ctx.lineTo(cx, cy - 128);
  ctx.lineTo(cx + 60, cy - 84);
  ctx.closePath();
  ctx.fill();
  // The glass lens: sooty grey, then clear, then burning gold
  const lens = ctx.createRadialGradient(cx - 20, cy - 20, 8, cx, cy, 84);
  if (state.lampLit) {
    lens.addColorStop(0, '#fff8d0');
    lens.addColorStop(0.5, '#ffd76a');
    lens.addColorStop(1, '#e89b3c');
  } else if (state.lensClean) {
    lens.addColorStop(0, '#cfe0ea');
    lens.addColorStop(1, '#7d94a6');
  } else {
    lens.addColorStop(0, '#4a4440');
    lens.addColorStop(1, '#241f1c');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(cx, cy, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, 82, 0, Math.PI * 2);
  ctx.stroke();
  // Fresnel rings on the lens
  ctx.strokeStyle = state.lampLit ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (const r of [26, 48, 68]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Soot streaks until the cloth has done its work
  if (!state.lensClean && !state.lampLit) {
    ctx.fillStyle = 'rgba(20,16,12,0.55)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(cx - 40 + i * 20, cy - 30 + (i % 2) * 50, 12, 26, 0.2 * i, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Wisp of smoke from a lamp that sputtered and died
  if (!state.lampLit && state.crankTurns > 0) {
    ctx.strokeStyle = 'rgba(180,180,180,0.4)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 90);
    ctx.quadraticCurveTo(cx + 14, cy - 130, cx - 6, cy - 160);
    ctx.stroke();
  }
  // Lit glow spilling over the room
  if (state.lampLit) {
    const glow = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    glow.addColorStop(0, 'rgba(255, 215, 106, 0.35)');
    glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 320, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.lampLit ? 'THE GREAT LAMP — BURNING' : 'THE GREAT LAMP', cx, cy + 140);
  ctx.restore();
}

function drawBeam(ctx, state) {
  if (!state.lampLit) return;
  const cx = 640;
  const cy = 292;
  const sweep = Math.sin(state.time * 0.55) * 0.5;
  const angle = -0.35 + sweep;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 620, 0);
  beam.addColorStop(0, 'rgba(255, 230, 150, 0.55)');
  beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(620, -120);
  ctx.lineTo(620, 120);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // The beam's bright patch on the sea
  ctx.fillStyle = 'rgba(255, 230, 150, 0.22)';
  ctx.beginPath();
  ctx.ellipse(1060 + Math.sin(state.time * 0.55) * 60, 420, 130, 16, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHotspotHints(ctx, state, ui) {
  const pulse = 0.55 + Math.sin(state.time * 2.4) * 0.35;
  for (const h of HOTSPOTS) {
    const cx = h.kind === 'circle' ? h.x : h.x + h.w / 2;
    const cy = h.kind === 'circle' ? h.y : h.y + h.h / 2;
    ctx.save();
    ctx.globalAlpha = ui.hovered && ui.hovered.id === h.id ? 1 : pulse * 0.8;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = ui.hovered && ui.hovered.id === h.id ? 3 : 2;
    ctx.setLineDash([6, 6]);
    if (h.kind === 'circle') {
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
    }
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, h.kind === 'circle' ? h.y - h.r - 16 : h.y - 16, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Tooltip label by the cursor
  if (ui.hovered && ui.mouse) {
    const label = ui.hovered.label;
    ctx.save();
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const x = Math.min(Math.max(ui.mouse.x + 16, 8), 1280 - w - 8);
    const y = Math.max(ui.mouse.y - 34, 8);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.9)';
    ctx.fillRect(x, y, w, 26);
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, 26);
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + 14);
    ctx.restore();
  }
}

function drawDialogueBanner(ctx, state, ui) {
  const line = ui.dialogueLine;
  if (!line) return;
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 8, 0.88)';
  ctx.fillRect(16, 12, 1248, 84);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 12, 1248, 84);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`${ui.dialogueSpeaker.toUpperCase()}  ·  THE LAST LANTERN`, 36, 38);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, line, 36, 62, 1208, 22);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Goal: ${state.goal}`, 1244, 38);
  ctx.restore();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawEndingOverlay(ctx, state) {
  if (!state.endingShown) return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 12, 26, 0.66)';
  ctx.fillRect(0, 0, 1280, 720);
  // The beam cuts through the dark overlay, so the lit lamp still reads.
  const sweep = Math.sin(state.time * 0.55) * 0.5;
  ctx.save();
  ctx.translate(640, 292);
  ctx.rotate(-0.35 + sweep);
  const beam = ctx.createLinearGradient(0, 0, 640, 0);
  beam.addColorStop(0, 'rgba(255, 230, 150, 0.5)');
  beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(640, -110);
  ctx.lineTo(640, 110);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE SHIP IS SAFE', 640, 300);
  ctx.fillStyle = '#f2e6c8';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('The beam found her in the storm — and brought her home.', 640, 350);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('— The End —', 640, 400);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('Click anywhere to play again', 640, 452);
  ctx.restore();
}

export { lerpColor, css };
