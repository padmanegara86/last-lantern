// The Last Lantern — game state: one object holds the whole puzzle.
// Progress is a small ladder, not a bag of flags: each rung remembers what
// Nara has already done, so Bram and the room can answer differently.
export const FLOOR_Y = 566;
export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-can';
export const ITEM_CLOTH = 'lens-cloth';

export const ITEM_NAMES = {
  [ITEM_KEY]: 'Brass key',
  [ITEM_OIL]: 'Oil can',
  [ITEM_CLOTH]: 'Lens cloth',
};

export const ITEM_HINTS = {
  [ITEM_KEY]: 'The key to the oil cabinet. Heavy, warm from Bram’s pocket.',
  [ITEM_OIL]: 'Lamp oil, half full. Smells of the sea and old wick.',
  [ITEM_CLOTH]: 'A soft cloth, folded neat. For a lens, never for hands.',
};

// Puzzle rungs: 0 talked-to-nobody, 1 Bram warned you, 2 cloth in hand,
// 3 lens clean, 4 lamp oiled, 5 the lamp is lit and the ship is safe.
export function createGameState() {
  return {
    rung: 0,
    talkedToBram: false,
    cabinetUnlocked: false,
    hasCloth: false,
    lensClean: false,
    lampOiled: false,
    lampLit: false,
    endingShown: false,
    selectedItem: null,
    inventory: [ITEM_KEY, ITEM_OIL],
    nara: { x: 640, targetX: 640, facing: -1, walking: false, stepPhase: 0 },
    beamAngle: -0.5,
    time: 0,
    rainSeed: 7,
    flash: 0,
    crankTurns: 0,
  };
}

export function resetGameState(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

export function addToInventory(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function removeFromInventory(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

// What the player still has to do, in plain words, for the goal line.
export function currentGoal(state) {
  if (state.lampLit) return 'The ship is safe. The light holds.';
  if (state.lampOiled) return 'Turn the crank wheel — wake the lamp.';
  if (state.lensClean) return 'Pour the oil into the lamp.';
  if (state.hasCloth) return 'Wipe the sooty lens with the cloth.';
  if (state.cabinetUnlocked) return 'Take the lens cloth from the cabinet.';
  if (state.talkedToBram) return 'Unlock the oil cabinet with the brass key.';
  return 'Talk to Bram, the old keeper.';
}

// The puzzle's memory: which rung the player has reached.
export function advanceRung(state, rung) {
  if (rung > state.rung) state.rung = rung;
}
