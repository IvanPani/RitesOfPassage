import Phaser from 'phaser';
import AltarScene, { ARENA_SIZE } from './altar.js';

const TRIALS = [
    { animal: 'Wolf', track: 'death', difficulty: 'Hard' },
    { animal: 'Sphinx' },
    { animal: 'Lion' },
    { animal: 'Horse', track: 'life', difficulty: 'Easy' },
    { animal: 'Serpent' },
    { animal: 'Griffin' },
    { animal: 'Stag' },
    { animal: 'Raven' },
    { animal: 'Bear' },
    { animal: 'Bull' },
    { animal: 'Owl' },
    { animal: 'Boar' },
];

function wheelPoint(angle, radius) {
    return [50 + Math.cos(angle) * radius, 50 + Math.sin(angle) * radius];
}

function sectorShape(start, sweep, gap, inner, outer) {
    const angles = Array.from({ length: 13 }, (_, step) => start + gap + (sweep - 2 * gap) * step / 12);
    const points = [...angles.map((angle) => wheelPoint(angle, outer)),
        ...angles.reverse().map((angle) => wheelPoint(angle, inner))];
    return `polygon(${points.map(([x, y]) => `${x.toFixed(3)}% ${y.toFixed(3)}%`).join(', ')})`;
}

function trialSector({ animal, track, difficulty }, index) {
    const sweep = 2 * Math.PI / TRIALS.length;
    const start = -Math.PI / 2 + index * sweep;
    const sector = sectorShape(start, sweep, .023, 30, 49.3);
    const interior = sectorShape(start, sweep, .036, 30.55, 48.75);
    const [labelX, labelY] = wheelPoint(start + sweep / 2, 39.5);
    const availability = track ? `data-track="${track}"` : 'aria-disabled="true"';

    return `
        <div class="ritual-wheel-sector" data-palette="${track ?? 'future'}"
            style="--sector: ${sector}; --sector-interior: ${interior}; --label-x: ${labelX}%; --label-y: ${labelY}%">
            <button type="button" class="ritual-track-button" ${availability} data-trial="${index}"
                aria-label="Trial of the ${animal} · ${difficulty ?? 'Próximamente'}">
                <span>${animal}</span>
            </button>
        </div>
    `;
}

document.body.innerHTML = `
    <main class="ritual">
        <header class="ritual-header">
            <h1>Rites of Passage</h1>
            <div id="ritual-actions" class="ritual-actions" hidden>
                <button type="button" id="ritual-back" class="ritual-button">Menú</button>
                <button type="button" id="ritual-start" class="ritual-button">Reiniciar</button>
            </div>
        </header>
        <div id="ritual-status" class="ritual-status" hidden>
            <div class="ritual-round-label">
                <span id="ritual-track"></span>
                <strong id="ritual-phase">Orquesta</strong>
            </div>
            <span id="ritual-score">Aciertos 0 · Perfectos 0 · Fallos 0</span>
        </div>
        <div class="ritual-stage">
            <div id="juego" tabindex="0" role="img" inert aria-label="Altar circular con una chamana en el centro, cuatro sectores de color en el anillo y cuatro tumbas periféricas"></div>
            <section id="ritual-menu" class="ritual-menu" aria-label="Elige un ritual">
                <div class="ritual-wheel" role="group" aria-label="Rueda de doce rituales">
                    ${TRIALS.map(trialSector).join('')}
                    <div class="ritual-wheel-center">
                        <p id="ritual-menu-title">Trial of the Wolf</p>
                        <span id="ritual-menu-difficulty">Hard</span>
                    </div>
                </div>
                <output id="ritual-menu-message" aria-live="polite"></output>
            </section>
        </div>
        <div id="ritual-info" class="ritual-info" hidden>
            <p id="ritual-hint" class="ritual-hint"></p>
            <output id="ritual-feedback" aria-live="polite"></output>
        </div>
        <audio id="ritual-audio" preload="none"></audio>
    </main>
`;

const wheel = document.querySelector('.ritual-wheel');
const wheelTitle = document.querySelector('#ritual-menu-title');
const wheelDifficulty = document.querySelector('#ritual-menu-difficulty');

for (const button of wheel.querySelectorAll('[data-trial]')) {
    const { animal, difficulty } = TRIALS[Number(button.dataset.trial)];
    const preview = () => {
        wheelTitle.textContent = `Trial of the ${animal}`;
        wheelDifficulty.textContent = difficulty ?? 'Próximamente';
        wheel.querySelector('.is-previewed')?.classList.remove('is-previewed');
        button.classList.add('is-previewed');
    };

    if (button.dataset.track === 'death') preview();
    button.addEventListener('pointerenter', preview);
    button.addEventListener('focus', preview);
    button.addEventListener('click', preview);
}

new Phaser.Game({
    type: Phaser.AUTO,
    ...ARENA_SIZE,
    parent: 'juego',
    transparent: true,
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: AltarScene,
});
