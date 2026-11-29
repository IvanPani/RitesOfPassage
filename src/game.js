import Phaser from 'phaser';
import AltarScene, { ARENA_SIZE } from './altar.js';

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
            <section id="ritual-menu" class="ritual-menu" aria-labelledby="ritual-menu-title">
                <h2 id="ritual-menu-title">Elige una canción</h2>
                <div class="ritual-track-list">
                    <button type="button" class="ritual-track-button" data-track="life">
                        <strong>Life</strong>
                        <span>Easy</span>
                    </button>
                    <button type="button" class="ritual-track-button" data-track="death">
                        <strong>Death</strong>
                        <span>Hard</span>
                    </button>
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
