// The Desert, 120 BPM. Each line is one 4/4 bar, with eight eighth-note slots.
// A dot leaves the accent free. Letters are channels and digits are wolf directions.
const EIGHTH_MS = 250;
const SLOTS_PER_BAR = 8;
const WOLF_DIRECTIONS = [
    [-2.7, 342], [-1.98, 319], [-1.02, 338], [-.35, 370],
    [.38, 351], [1.08, 315], [1.96, 319], [2.68, 350],
];

const PHRASES = [
    // Intro, followed by the entrance of the repeating percussion pattern.
    ['orquesta', [
        '....W.D.',
        'W.S.A.D.',
        'W.D.SA..',
        'W.S.A.D.',
        'W.D.S.AD',
        'W.SA.D..',
    ]],
    // A brighter layer enters around 0:12. Leave room to learn the first angles.
    ['chamana', [
        '..0.1.2.',
        '3..4.5..',
        '1.2.3..4',
        '5.4.3.0.',
    ]],
    ['orquesta', [
        '..W.DS.A',
        'W.A.SD.S',
        'W.D.S.AW',
        'W.SA.D.S',
    ]],
    // The low end becomes stronger around 0:28.
    ['chamana', [
        '..0.1.2.',
        '3..4.5.0',
        '1.2.3..4',
        '5.4.2.10',
    ]],
    ['orquesta', [
        '..WDS.A.',
        'W.DS.ADS',
        'WAS.DS.A',
        'W.DS.A.W',
    ]],
    ['chamana', [
        '..2.3..4',
        '5.6..70.',
        '1..2.34.',
        '5.4.3.21',
    ]],
    // Short reprise. The final decay plays out to the end of the file.
    ['orquesta', [
        '..W.D.SA',
        'W.SAD.WD',
    ]],
];

let start = 0;
export const LIFE_PHASES = PHRASES.map(([mode, bars]) => {
    const notes = bars.flatMap((bar, barIndex) =>
        [...bar].flatMap((slot, slotIndex) => {
            if (slot === '.') return [];
            const at = start + (barIndex * SLOTS_PER_BAR + slotIndex) * EIGHTH_MS;
            if (mode === 'orquesta') return [{ at, key: slot }];
            const [angle, approach] = WOLF_DIRECTIONS[Number(slot)];
            return [{ at, angle, approach }];
        }));
    const phase = { mode, start, notes };
    start += bars.length * SLOTS_PER_BAR * EIGHTH_MS;
    return phase;
});
