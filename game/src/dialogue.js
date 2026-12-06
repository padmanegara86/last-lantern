// The Last Lantern — dialogue: Bram remembers what Nara has done.
// Every line is chosen from the puzzle rung, so the old keeper never
// repeats a warning the player has already outgrown.
import { ITEM_CLOTH, ITEM_KEY, ITEM_OIL } from './state.js';

export const SPEAKER_NARA = 'Nara';
export const SPEAKER_BRAM = 'Bram';

export const DIALOGUE_HOLD_MS = 5200;

// What Bram says when Nara talks to him, by rung.
export function bramGreeting(state) {
  if (state.lampLit) {
    return 'There she burns, lad. Sixty years I kept her, and tonight you did.';
  }
  if (state.lampOiled) {
    return 'Oil in, lens clean. Now the crank — steady, both hands, don’t rush her.';
  }
  if (state.lensClean) {
    return 'That lens gleams like the day she was cast. Oil her now, before the wind turns.';
  }
  if (state.hasCloth) {
    return 'Good, you found my cloth. Wipe the soot off the lens, gentle as a gull’s wing.';
  }
  if (state.cabinetUnlocked) {
    return 'Take the cloth from the cabinet, lad. The lens is black with a winter of soot.';
  }
  if (state.talkedToBram) {
    return 'The brass key opens the oil cabinet, by the door. The cloth is inside.';
  }
  return 'The great lamp died at dusk, Nara. A ship is coming in past the rocks, and we are dark.';
}

// Nara's own examine lines, for hotspots clicked with nothing in hand.
export function examineLine(hotspotId, state) {
  switch (hotspotId) {
    case 'lamp':
      if (state.lampLit) return 'The lamp burns bright. Her beam is out on the water.';
      if (state.lampOiled) return 'Clean lens, fresh oil. She only needs the crank now.';
      if (state.lensClean) return 'The lens is clean. She needs oil before she will burn.';
      return 'The great lamp, cold and dark. Her lens is black with soot.';
    case 'cabinet':
      if (state.cabinetUnlocked) return 'The cabinet stands open. The cloth was folded inside.';
      return 'The oil cabinet. Locked tight — the brass key should fit.';
    case 'crank':
      return 'The crank wheel. It winds the lamp’s clockwork up, slow and heavy.';
    case 'bram':
      return 'Bram, keeper of this light for sixty years. His hands shake, but his eyes don’t.';
    default:
      return '';
  }
}

// What happens when the selected item is used on a hotspot.
// Returns { line, speaker, sound, apply } — apply mutates the state.
export function useItemOn(hotspotId, itemId, state) {
  if (hotspotId === 'cabinet' && itemId === ITEM_KEY) {
    if (state.cabinetUnlocked) {
      return { line: 'Already open. The cloth is waiting inside.', speaker: SPEAKER_NARA, sound: 'click' };
    }
    return {
      line: 'The key turns. Inside, folded neat: Bram’s lens cloth.',
      speaker: SPEAKER_NARA,
      sound: 'unlock',
      apply() {
        state.cabinetUnlocked = true;
        state.hasCloth = true;
        state.inventory.push(ITEM_CLOTH);
        state.selectedItem = null;
        if (state.rung < 2) state.rung = 2;
      },
    };
  }
  if (hotspotId === 'lamp' && itemId === ITEM_CLOTH) {
    if (state.lensClean) {
      return { line: 'The lens is already clean enough to see your face in.', speaker: SPEAKER_NARA, sound: 'click' };
    }
    if (!state.hasCloth) {
      return { line: 'I need the lens cloth first. It is in the oil cabinet.', speaker: SPEAKER_NARA, sound: 'click' };
    }
    return {
      line: 'Soot comes away in grey streaks. The lens gleams again.',
      speaker: SPEAKER_NARA,
      sound: 'wipe',
      apply() {
        state.lensClean = true;
        if (state.rung < 3) state.rung = 3;
      },
    };
  }
  if (hotspotId === 'lamp' && itemId === ITEM_OIL) {
    if (state.lampOiled) {
      return { line: 'She is full. No more oil will fit.', speaker: SPEAKER_NARA, sound: 'click' };
    }
    if (!state.lensClean) {
      return { line: 'Oil will not help a sooty lens. Clean her first.', speaker: SPEAKER_NARA, sound: 'click' };
    }
    return {
      line: 'Oil glugs into the reservoir. The wick drinks it up.',
      speaker: SPEAKER_NARA,
      sound: 'pour',
      apply() {
        state.lampOiled = true;
        state.inventory = state.inventory.filter((held) => held !== ITEM_OIL);
        state.selectedItem = null;
        if (state.rung < 4) state.rung = 4;
      },
    };
  }
  if (hotspotId === 'lamp' && itemId === ITEM_KEY) {
    return { line: 'No keyhole on the lamp. The key is for the cabinet.', speaker: SPEAKER_NARA, sound: 'click' };
  }
  if (hotspotId === 'cabinet' && itemId === ITEM_OIL) {
    return { line: 'The cabinet holds lamp things, not oil. The oil goes in the lamp.', speaker: SPEAKER_NARA, sound: 'click' };
  }
  if (hotspotId === 'crank') {
    return { line: 'The crank needs hands, not tools. Turn it when the lamp is ready.', speaker: SPEAKER_NARA, sound: 'click' };
  }
  return { line: 'That does nothing here.', speaker: SPEAKER_NARA, sound: 'click' };
}

// Turning the crank: the climax. Only a clean, oiled lamp catches.
export function turnCrank(state) {
  state.crankTurns += 1;
  if (state.lampLit) {
    return { line: 'The lamp is already burning. Let her shine.', speaker: SPEAKER_NARA, sound: 'click' };
  }
  if (state.lensClean && state.lampOiled) {
    return {
      line: 'The lamp sputters — coughs — then catches. Light floods the sea!',
      speaker: SPEAKER_NARA,
      sound: 'ignite',
      apply() {
        state.lampLit = true;
        state.endingShown = true;
        if (state.rung < 5) state.rung = 5;
      },
    };
  }
  if (!state.lensClean) {
    return { line: 'The crank groans. The lamp coughs smoke — her lens is still black with soot.', speaker: SPEAKER_NARA, sound: 'crank' };
  }
  return { line: 'The crank groans. The lamp coughs — she is clean, but her reservoir is dry.', speaker: SPEAKER_NARA, sound: 'crank' };
}
