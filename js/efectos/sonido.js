let audioCtx = null;
let sfxMuted = false;

/* ====================== 1) AUDIO ====================== */
function initAudio() {
    if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
    try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
    catch (e) { console.warn('Audio no disponible:', e); }
}
function tone(freq, dur, type, vol, when) {
    if (!audioCtx || sfxMuted) return;
    type = type || 'square'; vol = (vol == null) ? 0.14 : vol; when = when || 0;
    const t0 = audioCtx.currentTime + when;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
}
function sweep(f1, f2, dur, type, vol) {
    if (!audioCtx || sfxMuted) return;
    type = type || 'sawtooth'; vol = (vol == null) ? 0.12 : vol;
    const t0 = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0);
    o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
}
function sfxBeep() { tone(520, 0.04, 'sine', 0.12); }
function sfxBoot() {                       // sonido ÚNICO al loguearse
    sweep(90, 440, 0.45, 'triangle', 0.10);
    tone(523, 0.07, 'sine', 0.12, 0.12);
    tone(659, 0.07, 'sine', 0.12, 0.22);
    tone(988, 0.16, 'sine', 0.14, 0.32);
}
function sfxSearch() {                      // sonido ÚNICO al rastrear
    sweep(180, 600, 0.30, 'triangle', 0.10);
    tone(523, 0.06, 'sine', 0.06, 0.15);
    tone(587, 0.06, 'sine', 0.06, 0.22);
    tone(698, 0.08, 'sine', 0.07, 0.30);
}

/* --- sonidos de la CASCADA de paneles (estilo hacker) --- */
function sfxType() {                        // tick al escribir cada caracter
    if (!audioCtx || sfxMuted) return;
    /*tone(700 + Math.random() * 100, 0.005, 'triangle', 0.02);*/
}
function sfxLineDone() {                     // blip al terminar una línea
    tone(440, 0.03, 'sine', 0.08);
}
function sfxPanelOpen() {                     // sonido al empezar a llenar un panel
    sweep(300, 900, 0.12, 'sawtooth', 0.06);
    tone(440, 0.04, 'square', 0.06, 0.06);
}
function sfxPanelDone() {                     // confirmación al terminar un panel
    tone(440, 0.05, 'square', 0.07, 0);
    tone(550, 0.09, 'square', 0.08, 0.07);
}
function scanPing(d) {                         // ping de barrido del globo
    if (!audioCtx || sfxMuted) return;
    d = d || 0;
    const t = audioCtx.currentTime + d;
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(1500, t);
    o.frequency.exponentialRampToValueAtTime(2100, t + 0.08);
    g.gain.setValueAtTime(0.04, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(audioCtx.destination);
    o.start(t); o.stop(t + 0.15);
}
function sfxUplink() {                          // barrido grave al abrir el globo
    if (!audioCtx || sfxMuted) return;
    const t = audioCtx.currentTime;
    const o = audioCtx.createOscillator(), f = audioCtx.createBiquadFilter(), g = audioCtx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 1.0);
    f.type = 'lowpass';
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(2600, t + 1.0);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
    o.connect(f); f.connect(g); g.connect(audioCtx.destination);
    o.start(t); o.stop(t + 1.3);
    scanPing(0.9); scanPing(1.1);
}
function toggleMute() {
    sfxMuted = !sfxMuted;
    const b = document.getElementById('btn-mute');
    if (b) { b.textContent = sfxMuted ? '🔇 SFX OFF' : '🔊 SFX ON'; b.classList.toggle('muted', sfxMuted); }
    if (!sfxMuted) sfxBeep();
}

/* ====================== 2) GLOBO ORBITAL (proyección ortográfica) ======================
   Costas reales (Natural Earth) tomadas de WORLD_COAST (mundo-data.js).
   Si ese archivo no estuviera, cae al WORLD reducido de arriba.            */
