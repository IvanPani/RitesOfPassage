import Phaser from 'phaser';
import desert from '../assets/Musica/nojisuma-the-desert-10037.mp3?url';
import terra from '../assets/Musica/juniorsoundays-terra-21184.mp3?url';
import { LIFE_PHASES } from './life-chart.js';
import { DEATH_PHASES } from './death-chart.js';

export const ARENA_SIZE = { width: 1152, height: 768 };

const CENTER = { x: ARENA_SIZE.width / 2, y: ARENA_SIZE.height / 2 };
const GLYPH_EDGE_MARGIN = 36;
const EXTRA_APPROACH = 108;
const INNER_RADIUS = 158;
const OUTER_RADIUS = 224;
const CYAN = 0x65eaff;
const AIM_INNER_RADIUS = INNER_RADIUS + 4;
const AIM_OUTER_RADIUS = OUTER_RADIUS - 4;
const AIM_TARGET = 209;
const AIM_COLORS = { idle: 0x93bbc4, ready: 0xffdf91, hit: 0x76ffbc, miss: 0xff797b };
const ORCHESTRA_TARGET = (INNER_RADIUS + OUTER_RADIUS) / 2;
const PERFECT_ALIGNMENT = 8;
const PERFECT_COLOR = 0xffd68a;
const CHANNEL_GRACE = 8;
const AFTER_BEAT_MS = 217;
const ON_BEAT_MS = 70;
const ORCHESTRA_GLYPH_SCALE = 1.65;
const WOLF_GLYPH_SCALE = 1.12;
const HIT_FREQUENCIES = { W: 110, D: 155, S: 88, A: 196 };
const TRACKS = {
    life: {
        label: 'Life Easy', url: desert, phases: LIFE_PHASES, perfectWindow: 42,
        travel: { orquesta: 1500, chamana: 1750 },
    },
    death: {
        label: 'Death Hard', url: terra, phases: DEATH_PHASES, perfectWindow: 34,
        travel: { orquesta: 1800, chamana: 2100 },
    },
};
const CHANNELS = [
    { key: 'W', angle: -Math.PI / 2, color: 0x54ff73, glyph: 'fork', approach: 303 },
    { key: 'D', angle: 0, color: 0xff4d53, glyph: 'slash', approach: 385 },
    { key: 'S', angle: Math.PI / 2, color: 0x5d9cff, glyph: 'rune', approach: 303 },
    { key: 'A', angle: Math.PI, color: 0xff58be, glyph: 'branch', approach: 385 },
];

const RUNES = {
    fork: [[[-11, -13], [0, 0], [11, -13]], [[0, 0], [0, 15]], [[-10, 5], [10, 5]]],
    slash: [[[-14, -10], [10, -10], [-8, 13]], [[0, -10], [16, -10], [-1, 13]], [[3, 2], [12, 2], [4, 13]]],
    rune: [[[0, -12], [12, 0], [0, 12], [-12, 0], [0, -12]], [[-11, 15], [12, -16]]],
    branch: [[[-12, 5], [5, -13], [5, 15]], [[-12, 5], [14, 5]]],
    wolf: [[[-15, -10], [-10, -7], [-15, -17], [-2, -9], [5, -8], [10, -3], [18, 1], [13, 6],
        [3, 6], [-13, 13], [-7, 5], [-17, 8], [-12, 0], [-19, -2], [-10, -5], [-15, -10]],
        [[0, -3], [7, -1], [2, 1], [0, -3]]],
};

function polar(angle, radius) {
    return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}

function approachRadius(angle, originalRadius) {
    const [dx, dy] = polar(angle, 1);
    return Math.min(
        originalRadius + EXTRA_APPROACH,
        (CENTER.x - GLYPH_EDGE_MARGIN) / Math.abs(dx),
        (CENTER.y - GLYPH_EDGE_MARGIN) / Math.abs(dy),
    );
}

function path(graphic, points, width, color, alpha = 1, closed = false) {
    graphic.lineStyle(width, color, alpha);
    graphic.strokePoints(points.map(([x, y]) => ({ x, y })), closed);
}

function neonPath(graphic, points, color, closed = false) {
    path(graphic, points, 13, color, .08, closed);
    path(graphic, points, 7, color, .20, closed);
    path(graphic, points, 3.4, color, .94, closed);
    path(graphic, points, 1.15, 0xeaffff, .92, closed);
}

function neonCircle(graphic, radius, color) {
    graphic.lineStyle(15, color, .09).strokeCircle(0, 0, radius);
    graphic.lineStyle(7, color, .22).strokeCircle(0, 0, radius);
    graphic.lineStyle(3, color, .95).strokeCircle(0, 0, radius);
    graphic.lineStyle(1.1, 0xeaffff, .92).strokeCircle(0, 0, radius);
}

function ringSector(angle, halfWidth, innerRadius, outerRadius) {
    const arc = Array.from({ length: 31 }, (_, index) => angle - halfWidth + index * halfWidth / 15);
    return [...arc.map((point) => polar(point, outerRadius)),
        ...arc.reverse().map((point) => polar(point, innerRadius))];
}

const AIM_OUTLINE = ringSector(0, .195, AIM_INNER_RADIUS, AIM_OUTER_RADIUS);

function withinChannel(radius) {
    return radius >= INNER_RADIUS - CHANNEL_GRACE && radius <= OUTER_RADIUS + CHANNEL_GRACE;
}

export default class AltarScene extends Phaser.Scene {
    create() {
        this.tombs = this.drawTombs();
        const outer = this.atCenter();
        outer.lineStyle(2, CYAN, .33).strokeCircle(0, 0, OUTER_RADIUS + 9);
        this.channels = CHANNELS.map((channel) => this.drawChannel(channel));
        this.shaman = this.drawShaman();
        this.centerLight = this.atCenter();
        neonCircle(this.centerLight, INNER_RADIUS - 6, CYAN);
        this.centerPulse = this.atCenter().setAlpha(0);
        neonCircle(this.centerPulse, INNER_RADIUS - 6, CYAN);

        this.aim = this.atCenter().setDepth(1);
        this.aimZone = new Phaser.Geom.Polygon(AIM_OUTLINE.flat());
        this.aimAngle = -Math.PI / 2;
        this.notes = [];
        this.audio = document.querySelector('#ritual-audio');
        this.playRequest = 0;
        this.view = {
            canvas: document.querySelector('#juego'),
            menu: document.querySelector('#ritual-menu'),
            menuMessage: document.querySelector('#ritual-menu-message'),
            actions: document.querySelector('#ritual-actions'),
            back: document.querySelector('#ritual-back'),
            status: document.querySelector('#ritual-status'),
            track: document.querySelector('#ritual-track'),
            info: document.querySelector('#ritual-info'),
            start: document.querySelector('#ritual-start'),
            phase: document.querySelector('#ritual-phase'),
            hint: document.querySelector('#ritual-hint'),
            score: document.querySelector('#ritual-score'),
            feedback: document.querySelector('#ritual-feedback'),
        };
        this.bindControls();
        this.setPhase({ mode: 'orquesta', start: 0, notes: [] });
    }

    atCenter() {
        return this.add.graphics({ x: CENTER.x, y: CENTER.y });
    }

    drawTombs() {
        const group = this.add.container(CENTER.x, CENTER.y);
        for (const [x, y] of [[-420, -209], [420, -209], [-420, 209], [420, 209]]) {
            const tomb = this.add.graphics({ x, y }).setRotation(Math.atan2(y, x) + Math.PI / 2);
            const outline = [[-12, -26], [12, -26], [18, -17], [13, 22], [8, 27], [-8, 27], [-13, 22], [-18, -17]];
            path(tomb, outline, 1.6, 0xa38760, .66, true);
            path(tomb, outline.map(([px, py]) => [px * .7, py * .72]), 1, 0xa38760, .46, true);
            path(tomb, [[0, -12], [5, -5], [0, 2], [-5, -5]], 1, 0xc7ab81, .73, true);
            group.add(tomb);
        }
        return group;
    }

    drawChannel({ key, angle, color, glyph, approach }) {
        const points = ringSector(angle, Math.PI / 4 - .037, INNER_RADIUS, OUTER_RADIUS);
        const sector = this.atCenter();
        const pulse = this.atCenter().setAlpha(0);
        neonPath(sector, points, color, true);
        pulse.fillStyle(color, .31).fillPoints(points.map(([x, y]) => ({ x, y })), true);
        neonPath(pulse, points, color, true);

        const marker = this.atCenter();
        const [markerX, markerY] = polar(angle, OUTER_RADIUS + 9);
        marker.lineStyle(1, CYAN, .6).strokeCircle(markerX, markerY, 4);
        marker.fillStyle(CYAN, .64).fillCircle(markerX, markerY, 1.5);

        const [targetX, targetY] = polar(angle, ORCHESTRA_TARGET);
        const imprint = this.add.graphics({ x: CENTER.x + targetX, y: CENTER.y + targetY })
            .setScale(ORCHESTRA_GLYPH_SCALE);
        const perfectPulse = this.add.graphics({ x: imprint.x, y: imprint.y })
            .setScale(ORCHESTRA_GLYPH_SCALE).setAlpha(0);
        for (const stroke of RUNES[glyph]) {
            path(imprint, stroke, 4.5, color, .23);
            path(imprint, stroke, 1.15, color, .86);
            neonPath(perfectPulse, stroke, PERFECT_COLOR);
        }

        const [labelX, labelY] = polar(angle + Math.PI / 2, 48);
        const label = this.add.text(CENTER.x + targetX + labelX, CENTER.y + targetY + labelY, key, {
            fontFamily: 'system-ui, sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
            color: '#f2f8f8',
        }).setOrigin(.5);
        const area = this.add.zone(CENTER.x, CENTER.y).setOrigin(0);
        area.setInteractive(new Phaser.Geom.Polygon(points.flat()), Phaser.Geom.Polygon.Contains);
        area.input.cursor = 'pointer';
        area.on('pointerdown', () => this.playOrchestraNote(key));
        return { key, angle, color, glyph, approach, sector, pulse, marker, imprint, perfectPulse, label, area };
    }

    drawNote(glyph, color, angle) {
        const wolf = glyph === 'wolf';
        const graphic = this.add.graphics().setScale(wolf ? WOLF_GLYPH_SCALE : ORCHESTRA_GLYPH_SCALE).setVisible(false);
        for (const stroke of RUNES[glyph]) {
            neonPath(graphic, stroke, color);
        }

        if (wolf) {
            graphic.setRotation(angle + Math.PI);
            for (const [x, y, size] of [[-24, 0, 1.4], [-30, -5, 1], [-35, 4, .9]]) {
                graphic.fillStyle(color, .72).fillCircle(x, y, size);
            }
        }

        return graphic;
    }

    drawShaman() {
        const figure = this.atCenter();
        const strokes = [
            [[0, -99], [24, -97], [53, -133], [67, -106], [76, -75], [109, -39], [91, -42],
                [113, -15], [94, -22], [102, 8], [85, -8], [78, -30], [60, -49], [43, -52],
                [30, -42], [12, -44], [0, -51]],
            [[67, -81], [53, -116], [42, -96], [67, -81]],
            [[16, -71], [26, -82], [42, -84], [51, -80], [42, -72], [30, -69], [16, -71]],
            [[46, -49], [37, -26], [32, -42]],
            [[0, -46], [10, -53], [15, -61], [10, -66], [0, -67]],
            [[0, -18], [6, -30], [21, -37], [32, -36]],
            [[12, -16], [22, -12], [30, -12], [39, -16]],
            [[44, -31], [49, -19], [51, 3], [46, 26], [35, 46], [17, 61], [0, 65]],
            [[51, -29], [60, -10], [65, 9], [83, 35], [86, 50], [82, 60], [89, 73], [102, 87], [106, 105]],
            [[50, 49], [48, 68], [54, 84], [68, 97], [74, 114], [68, 130]],
            [[28, 55], [26, 77], [31, 94], [41, 107], [48, 124], [45, 138]],
            [[0, 15], [5, 13], [8, 17]], [[0, 28], [6, 26], [14, 32], [6, 36], [0, 37]],
            [[0, 122], [20, 119], [39, 108]],
        ];

        for (const stroke of strokes) {
            neonPath(figure, stroke, CYAN);
            neonPath(figure, stroke.map(([x, y]) => [-x, y]), CYAN);
        }

        neonPath(figure, [[0, -19], [0, 7]], CYAN);
        neonPath(figure, [[-12, 32], [12, 32]], CYAN);
        for (const x of [-66, 66]) {
            figure.lineStyle(5, CYAN, .24).strokeCircle(x, 40, 11);
            figure.lineStyle(2, CYAN, .97).strokeCircle(x, 40, 11);
            figure.lineStyle(1.4, CYAN, .87).strokeCircle(x, 40, 5);
        }

        return figure;
    }

    async playTrack(trackId) {
        const track = TRACKS[trackId];
        const request = ++this.playRequest;
        this.playing = false;
        this.audio.pause();

        if (this.selectedTrack !== trackId) {
            this.audio.src = track.url;
            this.selectedTrack = trackId;
        }
        this.audio.currentTime = 0;
        this.view.menuMessage.textContent = `Cargando ${track.label}…`;

        if (typeof AudioContext === 'function') {
            this.hitAudio ??= new AudioContext();
            if (this.hitAudio.state === 'suspended') this.hitAudio.resume().catch(() => {});
        }

        try {
            await this.audio.play();
        } catch {
            if (request !== this.playRequest) return;
            this.openMenu('No se pudo reproducir la canción. Vuelve a elegir una pista.');
            return;
        }
        if (request !== this.playRequest) return;

        this.view.track.textContent = track.label;
        this.view.menuMessage.textContent = '';
        this.showMenu(false);
        this.startRound();
    }

    showMenu(visible) {
        this.view.menu.hidden = !visible;
        this.view.canvas.inert = visible;
        this.view.actions.hidden = visible;
        this.view.status.hidden = visible;
        this.view.info.hidden = visible;
    }

    openMenu(message = '') {
        this.playRequest += 1;
        this.audio.pause();
        this.playing = false;
        this.setPhase({ mode: 'orquesta', start: 0, notes: [] });
        this.showMenu(true);
        this.view.menuMessage.textContent = message;
        const previousTrack = this.view.menu.querySelector(`[data-track="${this.selectedTrack ?? 'life'}"]`);
        previousTrack.focus();
    }

    startRound() {
        this.hits = 0;
        this.perfects = 0;
        this.misses = 0;
        this.playing = true;
        this.elapsed = 0;
        this.phaseIndex = 0;
        this.track = TRACKS[this.selectedTrack];
        this.noteCount = this.track.phases.reduce((total, phase) => total + phase.notes.length, 0);
        this.view.start.textContent = 'Reiniciar';
        this.updateScore();
        this.setPhase(this.track.phases[0]);
        this.view.canvas.focus();
    }

    setPhase(phase) {
        const { mode, start, notes } = phase;
        this.mode = mode;
        this.aimResult = null;
        this.feedbackTimer?.remove();
        this.notes.forEach(({ graphic }) => graphic.destroy());
        const orchestra = mode === 'orquesta';

        for (const { sector, pulse, marker, imprint, perfectPulse, label, area } of this.channels) {
            sector.setAlpha(orchestra ? 1 : .15);
            marker.setVisible(!orchestra);
            label.setVisible(orchestra);
            imprint.setVisible(orchestra).setAlpha(.54);
            area.input.enabled = orchestra && this.playing === true;
            this.tweens.killTweensOf([pulse, perfectPulse]);
            pulse.setAlpha(0);
            perfectPulse.setAlpha(0);
        }
        this.tombs.setAlpha(orchestra ? .55 : .35);
        this.shaman.setAlpha(orchestra ? .37 : .91);
        this.centerLight.setAlpha(orchestra ? .43 : 1);
        this.tweens.killTweensOf(this.centerPulse);
        this.centerPulse.setAlpha(0);
        this.aim.setVisible(!orchestra && this.playing === true);

        this.notes = notes.map((note) => {
            const channel = note.key && this.channels.find(({ key }) => key === note.key);
            const angle = channel?.angle ?? note.angle;
            const approach = approachRadius(angle, channel?.approach ?? note.approach);
            const targetRadius = channel ? ORCHESTRA_TARGET : AIM_TARGET;
            const exitRadius = channel ? INNER_RADIUS - CHANNEL_GRACE : AIM_INNER_RADIUS;
            const travel = this.track.travel[mode];
            const spawn = Math.max(start, note.at - travel);
            const speed = (approach - targetRadius) / travel;
            const lead = note.at - spawn;
            return {
                at: note.at, angle, channel, targetRadius, exitRadius, spawn, speed, lead,
                extraDistance: speed * (travel - lead),
                graphic: this.drawNote(channel?.glyph ?? 'wolf', channel?.color ?? CYAN, angle),
            };
        });

        this.view.phase.textContent = orchestra ? 'Orquesta' : 'Chamana';
        this.view.hint.textContent = orchestra
            ? 'Pulsa W, A, S o D dentro del arco. Para un Perfecto, calca la silueta en el golpe musical.'
            : 'Apunta con el ratón y pulsa Espacio con el glifo dentro del recuadro. El destello marca el golpe.';
        this.showFeedback(this.playing ? (orchestra ? 'Empieza Orquesta' : 'Entra Chamana') : '');
        if (!orchestra) this.updateAim();
    }

    update() {
        if (!this.playing) return;
        this.updateNotes(this.audio.currentTime * 1000);
    }

    updateNotes(time) {
        this.elapsed = time;
        const phases = this.track.phases;

        for (let next = phases[this.phaseIndex + 1]; next && time >= next.start; next = phases[this.phaseIndex + 1]) {
            this.resolveRemainingNotes();
            this.phaseIndex += 1;
            this.setPhase(next);
        }

        if (this.mode === 'orquesta') {
            for (const { imprint } of this.channels) imprint.setAlpha(.54);
        }

        for (const note of this.notes) {
            if (note.resolved || time < note.spawn) continue;

            const relativeTime = time - note.at;
            // A note at a phase change covers the extra distance early, then approaches at the normal speed.
            const approachRemaining = Math.max(0, -relativeTime) / Math.max(1, note.lead);
            note.radius = relativeTime <= 0
                ? note.targetRadius - relativeTime * note.speed + note.extraDistance * approachRemaining ** 2
                : note.targetRadius - (note.targetRadius - note.exitRadius) * relativeTime / AFTER_BEAT_MS;
            if (note.radius < note.exitRadius) {
                this.resolve(note, false);
                continue;
            }

            const [x, y] = polar(note.angle, note.radius);
            const inZone = note.channel ? withinChannel(note.radius) : note.radius <= AIM_OUTER_RADIUS;
            const accent = Math.max(0, 1 - Math.abs(relativeTime) / 100);
            note.graphic.setPosition(CENTER.x + x, CENTER.y + y).setVisible(true)
                .setAlpha(Math.min(1, (inZone ? .88 : .72) + accent * .25));
            if (note.channel) {
                const { imprint } = note.channel;
                imprint.setAlpha(Math.max(imprint.alpha, .54 + accent * .46));
            } else {
                note.graphic.setScale(WOLF_GLYPH_SCALE * (1 + accent * .22));
            }
        }

        if (this.mode === 'chamana') this.updateAim();
    }

    resolveRemainingNotes() {
        for (const note of this.notes) {
            if (!note.resolved) this.resolve(note, false);
        }
    }

    finishRound() {
        this.resolveRemainingNotes();
        this.playing = false;
        this.audio.pause();
        this.aim.setVisible(false);
        this.feedbackTimer?.remove();
        this.view.start.textContent = 'Repetir';
        this.view.phase.textContent = 'Secuencia completa';
        this.showFeedback(`${this.hits} de ${this.noteCount} glifos acertados · ${this.perfects} perfectos`);
    }

    aimAtPointer(pointer) {
        if (this.mode !== 'chamana' || !this.playing) return;
        const dx = pointer.x - CENTER.x;
        const dy = pointer.y - CENTER.y;
        if (Math.hypot(dx, dy) < 18) return;

        this.aimAngle = Math.atan2(dy, dx);
        this.updateAim();
    }

    closestToBeat(notes) {
        return notes.reduce((closest, note) => {
            if (!closest || Math.abs(this.elapsed - note.at) < Math.abs(this.elapsed - closest.at)) return note;
            return closest;
        }, undefined);
    }

    targetUnderAim() {
        const targets = this.notes.filter((note) => {
            if (note.resolved || !note.graphic.visible) return false;
            const [x, y] = polar(note.angle - this.aimAngle, note.radius);
            return Phaser.Geom.Polygon.Contains(this.aimZone, x, y);
        });
        return this.closestToBeat(targets);
    }

    updateAim() {
        this.aim.setRotation(this.aimAngle);
        const state = this.aimResult ?? (this.targetUnderAim() ? 'ready' : 'idle');
        if (state === this.aimState) return;

        this.aimState = state;
        const color = AIM_COLORS[state];
        this.aim.clear();
        this.aim.fillStyle(color, state === 'idle' ? .08 : .22)
            .fillPoints(this.aimZone.points, true);
        path(this.aim, AIM_OUTLINE, 8, color, .15, true);
        path(this.aim, AIM_OUTLINE, 2.4, color, .94, true);
    }

    playOrchestraNote(key) {
        if (!this.playing) return;
        this.update();
        if (this.mode !== 'orquesta') return;
        this.view.canvas.focus({ preventScroll: true });
        const eligible = this.notes.filter((note) =>
            !note.resolved && note.graphic.visible && withinChannel(note.radius));
        const note = this.closestToBeat(eligible.filter(({ channel }) => channel.key === key));
        if (note) {
            this.resolve(note, true);
        } else {
            this.showFeedback(eligible.length ? 'Canal incorrecto' : 'Fuera del arco', 'miss');
        }
    }

    playChamanaNote() {
        if (!this.playing) return;
        this.update();
        if (this.mode !== 'chamana') return;
        const note = this.targetUnderAim();
        this.aimResult = note ? 'hit' : 'miss';
        if (note) {
            this.resolve(note, true);
        } else {
            this.showFeedback('Fuera del recuadro', 'miss');
        }
        this.updateAim();

        this.feedbackTimer?.remove();
        this.feedbackTimer = this.time.delayedCall(270, () => {
            this.aimResult = null;
            this.updateAim();
        });
    }

    resolve(note, hit) {
        note.resolved = true;
        note.graphic.setVisible(false);
        if (!hit) {
            this.misses += 1;
            this.updateScore();
            this.showFeedback('Fallo · Glifo perdido', 'miss');
            return;
        }

        const timingError = Math.abs(this.elapsed - note.at);
        const perfect = note.channel && timingError <= this.track.perfectWindow
            && Math.abs(note.radius - note.targetRadius) <= PERFECT_ALIGNMENT;
        this.hits += 1;
        this.playHitSound(note.channel?.key);
        this.flash(note.channel?.pulse ?? this.centerPulse);
        if (perfect) {
            this.perfects += 1;
            this.flash(note.channel.perfectPulse);
        }

        this.updateScore();
        const onBeat = !note.channel && timingError <= ON_BEAT_MS;
        const message = perfect ? 'Perfecto' : onBeat ? 'A tiempo' : 'Acierto';
        this.showFeedback(message, perfect ? 'perfect' : 'hit');
    }

    playHitSound(key) {
        const context = this.hitAudio;
        if (context?.state !== 'running') return;
        const start = context.currentTime;
        const voice = context.createOscillator();
        const gain = context.createGain();
        const frequency = HIT_FREQUENCIES[key] ?? 310;
        const duration = key ? .095 : .14;
        voice.type = key ? 'sine' : 'triangle';
        voice.frequency.setValueAtTime(frequency * (key ? 1.7 : 1.02), start);
        voice.frequency.exponentialRampToValueAtTime(frequency, start + duration * .6);
        gain.gain.setValueAtTime(.0001, start);
        gain.gain.exponentialRampToValueAtTime(key ? .11 : .06, start + .008);
        gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
        voice.connect(gain).connect(context.destination);
        voice.start(start);
        voice.stop(start + duration);
    }

    updateScore() {
        this.view.score.textContent = `Aciertos ${this.hits} · Perfectos ${this.perfects} · Fallos ${this.misses}`;
    }

    showFeedback(message, state = '') {
        this.view.feedback.textContent = message;
        this.view.feedback.dataset.state = state;
    }

    flash(pulse) {
        this.tweens.killTweensOf(pulse);
        pulse.setAlpha(1);
        this.tweens.add({ targets: pulse, alpha: 0, duration: 380, ease: 'Cubic.Out' });
    }

    bindControls() {
        const events = new AbortController();
        this.events.once('shutdown', () => {
            events.abort();
            this.playRequest += 1;
            this.audio.pause();
            this.hitAudio?.close().catch(() => {});
        });
        const options = { signal: events.signal };
        for (const button of this.view.menu.querySelectorAll('[data-track]')) {
            button.addEventListener('click', () => this.playTrack(button.dataset.track), options);
        }
        this.view.start.addEventListener('click', () => this.playTrack(this.selectedTrack), options);
        this.view.back.addEventListener('click', () => this.openMenu(), options);
        this.audio.addEventListener('ended', () => {
            if (!this.playing) return;
            this.updateNotes(this.audio.currentTime * 1000);
            this.finishRound();
        }, options);

        for (const { key } of this.channels) {
            this.input.keyboard.on(`keydown-${key}`, (event) => {
                if (!event.repeat) this.playOrchestraNote(key);
            });
        }

        this.input.on('pointermove', (pointer) => this.aimAtPointer(pointer));
        this.input.on('pointerdown', (pointer) => this.aimAtPointer(pointer));
        this.input.keyboard.on('keydown-SPACE', (event) => {
            if (!this.playing || this.mode !== 'chamana' || event.repeat || event.target instanceof HTMLButtonElement) return;
            event.preventDefault();
            this.playChamanaNote();
        });
    }
}
