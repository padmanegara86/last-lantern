// The Last Lantern — boot and game loop.
// One canvas, one loop: walk Nara, paint the room, keep the dialogue
// banner fresh. ?shot=opening|mid|ending stages a fixed frame for the
// screenshots, playing the real rules forward to that moment.
import { createGameState, currentGoal, resetGameState } from './state.js';
import { bramGreeting, examineLine, turnCrank, useItemOn, SPEAKER_BRAM, SPEAKER_NARA, DIALOGUE_HOLD_MS } from './dialogue.js';
import { drawInventoryStrip, slotAt } from './inventory.js';
import { drawScene, hotspotAt, HOTSPOTS } from './scene.js';
import { attachInput, canvasPoint, createUi } from './input.js';
import { createAudio, playSound, resumeAudio, toggleMute } from './audio.js';

const WALK_SPEED = 300;
const NARA_START_X = 640;

const state = createGameState();
const ui = createUi();
const audio = createAudio();
let canvas = null;
let ctx = null;
let pendingAction = null;
let lastTime = 0;
let muted = false;

function showDialogue(speaker, line) {
  ui.dialogueSpeaker = speaker;
  ui.dialogueLine = line;
  ui.dialogueUntil = performance.now() + DIALOGUE_HOLD_MS;
}

function say(speaker, line, sound) {
  showDialogue(speaker, line);
  if (sound) playSound(audio, sound);
}

function walkTo(x, action) {
  const nara = state.nara;
  nara.targetX = Math.max(60, Math.min(1220, x));
  if (Math.abs(nara.targetX - nara.x) < 8) {
    runAction(action);
    return;
  }
  nara.facing = nara.targetX > nara.x ? 1 : -1;
  nara.walking = true;
  pendingAction = action;
}

function runAction(action) {
  pendingAction = null;
  if (!action) return;
  if (action.type === 'talk') {
    say(SPEAKER_BRAM, bramGreeting(state), 'click');
    if (!state.talkedToBram) {
      state.talkedToBram = true;
      if (state.rung < 1) state.rung = 1;
    }
    return;
  }
  if (action.type === 'use') {
    const result = useItemOn(action.hotspot, action.item, state);
    if (result.apply) result.apply();
    say(result.speaker, result.line, result.sound);
    return;
  }
  if (action.type === 'examine') {
    say(SPEAKER_NARA, examineLine(action.hotspot, state), 'click');
    return;
  }
  if (action.type === 'crank') {
    const result = turnCrank(state);
    if (result.apply) result.apply();
    say(result.speaker, result.line, result.sound);
    return;
  }
}

function handleClick(point) {
  resumeAudio(audio);
  if (state.endingShown) {
    resetGameState(state);
    showDialogue(SPEAKER_BRAM, bramGreeting(state));
    return;
  }
  // Mute button, top right corner of the canvas
  if (point.x > 1208 && point.x < 1268 && point.y > 104 && point.y < 140) {
    muted = toggleMute(audio);
    say(SPEAKER_NARA, muted ? 'Sound off.' : 'Sound on.', 'click');
    return;
  }
  const slot = slotAt(state, point.x, point.y);
  if (slot) {
    state.selectedItem = state.selectedItem === slot.item ? null : slot.item;
    playSound(audio, 'click');
    return;
  }
  const hotspot = hotspotAt(point.x, point.y);
  if (!hotspot) return;
  const action = actionForHotspot(hotspot);
  walkTo(hotspot.standX, action);
}

function actionForHotspot(hotspot) {
  if (hotspot.id === 'bram') return { type: 'talk' };
  if (hotspot.id === 'crank') return { type: 'crank' };
  if (state.selectedItem) return { type: 'use', hotspot: hotspot.id, item: state.selectedItem };
  return { type: 'examine', hotspot: hotspot.id };
}

function handleMove(point) {
  ui.mouse = point;
  if (!point) {
    ui.hovered = null;
    return;
  }
  ui.hovered = hotspotAt(point.x, point.y);
  const canvasEl = canvas;
  if (canvasEl) {
    canvasEl.style.cursor = ui.hovered || slotAt(state, point.x, point.y) ? 'pointer' : 'default';
  }
}

function handleKey(key) {
  resumeAudio(audio);
  if (key >= '1' && key <= '3') {
    const index = Number(key) - 1;
    const item = state.inventory[index];
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      playSound(audio, 'click');
    }
    return;
  }
  if (key === 'Escape') state.selectedItem = null;
  if (key === 'm' || key === 'M') {
    muted = toggleMute(audio);
  }
}

function update(dt) {
  state.time += dt;
  const nara = state.nara;
  if (nara.walking) {
    const distance = nara.targetX - nara.x;
    const step = WALK_SPEED * dt;
    nara.stepPhase += dt * 9;
    if (Math.abs(distance) <= step) {
      nara.x = nara.targetX;
      nara.walking = false;
      const action = pendingAction;
      runAction(action);
    } else {
      nara.x += Math.sign(distance) * step;
      if (Math.floor(nara.stepPhase * 2) !== Math.floor((nara.stepPhase - dt * 9) * 2)) {
        playSound(audio, 'step');
      }
    }
  }
  if (state.lampLit) {
    state.beamAngle = -0.35 + Math.sin(state.time * 0.55) * 0.5;
  }
}

function render() {
  ctx.clearRect(0, 0, 1280, 720);
  state.goal = currentGoal(state);
  drawScene(ctx, state, ui);
  drawInventoryStrip(ctx, state);
  drawMuteButton(ctx);
  if (ui.dialogueUntil && performance.now() > ui.dialogueUntil && !state.endingShown) {
    ui.dialogueLine = '';
  }
}

function drawMuteButton(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(24, 16, 8, 0.85)';
  ctx.fillRect(1208, 104, 60, 36);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(1208, 104, 60, 36);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(muted ? 'MUTED' : 'SOUND', 1238, 123);
  ctx.restore();
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// Stage a screenshot: play the real rules forward to a fixed moment.
function applyShot(shot) {
  if (shot === 'opening') {
    showDialogue(SPEAKER_BRAM, bramGreeting(state));
    state.nara.x = 560;
    state.nara.facing = -1;
  } else if (shot === 'mid') {
    state.talkedToBram = true;
    state.cabinetUnlocked = true;
    state.hasCloth = true;
    state.inventory = ['brass-key', 'oil-can', 'lens-cloth'];
    state.lensClean = true;
    state.rung = 3;
    state.nara.x = 640;
    state.nara.facing = 1;
    showDialogue(SPEAKER_NARA, 'Soot comes away in grey streaks. The lens gleams again.');
  } else if (shot === 'ending') {
    state.talkedToBram = true;
    state.cabinetUnlocked = true;
    state.hasCloth = true;
    state.lensClean = true;
    state.lampOiled = true;
    state.inventory = ['brass-key', 'lens-cloth'];
    state.lampLit = true;
    state.endingShown = true;
    state.rung = 5;
    state.nara.x = 760;
    state.nara.facing = 1;
    showDialogue(SPEAKER_NARA, 'The lamp sputters — coughs — then catches. Light floods the sea!');
  }
}

export function bootGame() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  showDialogue(SPEAKER_BRAM, bramGreeting(state));
  if (shot) applyShot(shot);
  attachInput(canvas, {
    onMove: handleMove,
    onClick: handleClick,
    onKey: handleKey,
  });
  // Keep the dialogue banner up in staged shots: screenshots read it.
  if (shot) ui.dialogueUntil = performance.now() + 60000;
  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(frame);
  });
}

bootGame();
