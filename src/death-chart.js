// Terra: 100 BPM, with the first rhythmic attack at about 36 ms.
// Each pattern is a bar of eighth notes. Letters are channels and digits are wolf directions.
const DOWNBEAT_MS = 36;
const EIGHTH_MS = 300;
const SLOTS_PER_BAR = 8;
const WOLF_DIRECTIONS = [
    [-2.7, 342], [-1.98, 319], [-1.02, 338], [-.35, 370],
    [.38, 351], [1.08, 315], [1.96, 319], [2.68, 350],
];

const INTRO = ['W...S...', '..D.A...', 'W.D...S.', 'A...D.S.'];
const ORCHESTRA_PULSE = ['W.D.S.A.', 'W..DS.A.', 'W.A.DS..', 'W.SA.D.S'];
const ORCHESTRA_BUILD = ['W.DS.A.D', 'WAS.DS.A', 'W.DS.AW.', 'W.SAD.WD'];
const ORCHESTRA_PEAK = ['WDSAWD.S', 'W.ADWSDA', 'WDAS.DSA', 'WASDW.DS'];
const CHAMANA_INTRO = ['0...1...', '..2.3...', '4.5.....', '6...7.0.'];
const CHAMANA_PULSE = ['0.1.2.3.', '4..5.6..', '7.0.1..2', '3.4.5.6.'];
const CHAMANA_BUILD = ['1.2.3..4', '5.6..70.', '1..2.34.', '5.4.3.21'];
const CHAMANA_PEAK = ['1.2.34.5', '6.70.12.', '3.4.56.7', '0.12.34.'];

// Phrase starts are zero-based bars. The quieter passages use their own accent patterns below.
const PHRASES = [
    [0, 'orquesta', INTRO],
    [8, 'chamana', CHAMANA_INTRO],
    [16, 'orquesta', ORCHESTRA_PULSE],
    [24, 'chamana', CHAMANA_PULSE],
    [32, 'orquesta', ORCHESTRA_BUILD], // 1:16.8, bass arrives
    [40, 'chamana', CHAMANA_PULSE],
    [48, 'orquesta', ORCHESTRA_BUILD],
    [56, 'chamana', CHAMANA_BUILD],
    [64, 'orquesta', INTRO], // 2:33.6, percussion recedes
    [72, 'chamana', CHAMANA_PULSE],
    [80, 'orquesta', ORCHESTRA_PULSE], // 3:14.4, short silence and pickup
    [88, 'chamana', CHAMANA_BUILD], // 3:31.2, beat returns
    [96, 'orquesta', ORCHESTRA_PEAK],
    [104, 'chamana', CHAMANA_INTRO], // 4:09.6, breakdown
    [112, 'orquesta', ORCHESTRA_PULSE],
    [120, 'chamana', CHAMANA_BUILD],
    [128, 'orquesta', INTRO], // 5:07.2, interlude
    [132, 'chamana', CHAMANA_PEAK], // 5:16.8, heavy return
    [140, 'orquesta', ORCHESTRA_PEAK],
    [148, 'chamana', CHAMANA_INTRO],
];
const END_BAR = 150;

const BAR_OVERRIDES = new Map([
    [0, '....W...'],
    [40, '.....3.4'],
    [64, '..W.S.A.'],
    [65, 'W.D.S...'],
    [66, 'D....S.A'],
    [67, 'AD.....S'],
    [68, 'W.....D.'],
    [69, 'W......D'],
    [70, 'W....DS.'],
    [71, 'A...D..S'],
    [81, '........'],
    [82, 'W..D.S.A'],
    [83, '....W..D'],
    [84, '..S..A.D'],
    [85, 'W..S.DA.'],
    [86, '..W.SD.A'],
    [87, '.W.D.S.A'],
    [104, '...4.5..'],
    [105, '.6......'],
    [106, '.7....0.'],
    [107, '...1.2..'],
    [108, '.3.4....'],
    [109, '...5...6'],
    [110, '.7.0.1..'],
    [111, '.2.3.4.5'],
    [128, '..W....A'],
    [129, '.W.S.D..'],
    [130, '.D.W.S.A'],
    [131, '.W.D.S.A'],
    [140, '......SD'],
    [148, '..4.5.6.'],
    [149, '0.1..2..'],
]);

// Some attacks in the bridges and outro are off the main grid.
const ATTACK_CORRECTIONS = new Map([
    [65 * 8 + 2, -42], [65 * 8 + 4, -43], [67 * 8 + 1, 28],
    [82 * 8, -12], [83 * 8 + 7, 44],
    [84 * 8 + 2, -22], [85 * 8 + 3, 32], [86 * 8 + 2, 22],
    [87 * 8 + 3, 31], [104 * 8 + 5, 34], [105 * 8 + 1, 37],
    [106 * 8 + 1, 22], [128 * 8 + 2, 47], [129 * 8 + 5, 26],
    [130 * 8 + 5, 30], [131 * 8 + 1, 27], [140 * 8 + 7, 32],
    [149 * 8 + 5, 42],
]);

const phases = PHRASES.map(([firstBar, mode, patterns], index) => {
    const endBar = PHRASES[index + 1]?.[0] ?? END_BAR;
    const notes = [];

    for (let bar = firstBar; bar < endBar; bar += 1) {
        const pattern = BAR_OVERRIDES.get(bar) ?? patterns[(bar - firstBar) % patterns.length];
        for (const [slotIndex, slot] of [...pattern].entries()) {
            // Make space to read the new mode before its first note.
            if (slot === '.' || (bar === firstBar && slotIndex < 2)) continue;

            const gridIndex = bar * SLOTS_PER_BAR + slotIndex;
            const at = DOWNBEAT_MS + gridIndex * EIGHTH_MS + (ATTACK_CORRECTIONS.get(gridIndex) ?? 0);

            if (mode === 'orquesta') {
                notes.push({ at, key: slot });
            } else {
                const [angle, approach] = WOLF_DIRECTIONS[Number(slot)];
                notes.push({ at, angle, approach });
            }
        }
    }

    return { mode, start: firstBar === 0 ? 0 : DOWNBEAT_MS + firstBar * SLOTS_PER_BAR * EIGHTH_MS, notes };
});

// Start just before the first full kick-and-bass downbeat.
const FIRST_PLAYABLE_BAR = 41;
const PLAYBACK_START_MS = FIRST_PLAYABLE_BAR * SLOTS_PER_BAR * EIGHTH_MS;
const firstPhaseIndex = phases.findLastIndex(({ start }) => start <= PLAYBACK_START_MS);
const [opening, ...laterPhases] = phases.slice(firstPhaseIndex);

export const DEATH_PHASES = [
    {
        ...opening,
        start: PLAYBACK_START_MS,
        notes: opening.notes.filter(({ at }) => at >= PLAYBACK_START_MS + 2 * EIGHTH_MS),
    },
    ...laterPhases,
];
