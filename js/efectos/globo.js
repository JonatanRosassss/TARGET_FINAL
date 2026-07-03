const COAST = (typeof WORLD_COAST !== 'undefined') ? WORLD_COAST : WORLD;
const GLOBE_TILT = 20 * Math.PI / 180;     // inclinación del eje (look natural)
const SIN_T = Math.sin(GLOBE_TILT), COS_T = Math.cos(GLOBE_TILT);
let gctx = null, gCanvas = null, gSize = 0, gRot = 0, gRAF = null;

function globeSetup() {
    gCanvas = document.getElementById('globe-canvas');
    if (!gCanvas) return false;
    const dpr = window.devicePixelRatio || 1;
    const box = gCanvas.clientWidth || 460;
    gSize = box;
    gCanvas.width = Math.round(box * dpr);
    gCanvas.height = Math.round(box * dpr);
    gctx = gCanvas.getContext('2d');
    gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
}
/* devuelve {x,y,v}: v=true si el punto está en la cara visible */
function project(lon, lat) {
    const cx = gSize / 2, cy = gSize / 2, R = gSize * 0.44;
    const lam = (lon - gRot) * Math.PI / 180, phi = lat * Math.PI / 180;
    const cphi = Math.cos(phi), sphi = Math.sin(phi), clam = Math.cos(lam);
    const cosc = SIN_T * sphi + COS_T * cphi * clam;     // coseno del ángulo central
    return { x: cx + R * cphi * Math.sin(lam), y: cy - R * (COS_T * sphi - SIN_T * cphi * clam), v: cosc >= 0 };
}
/* dibuja un camino [lon,lat,...]; corta el trazo cuando pasa al lado oculto */
function drawFlat(pts) {
    let started = false;
    for (let i = 0; i < pts.length; i += 2) {
        const p = project(pts[i], pts[i + 1]);
        if (p.v) {
            if (!started) { gctx.moveTo(p.x, p.y); started = true; }
            else gctx.lineTo(p.x, p.y);
        } else { started = false; }
    }
}
function globeFrame() {
    if (!gctx) { gRAF = null; return; }
    const cx = gSize / 2, cy = gSize / 2, R = gSize * 0.44;
    gctx.clearRect(0, 0, gSize, gSize);

    // océano (disco con sombreado)
    const grd = gctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    grd.addColorStop(0, 'rgba(0,40,60,0.55)');
    grd.addColorStop(1, 'rgba(0,8,14,0.10)');
    gctx.beginPath(); gctx.arc(cx, cy, R, 0, Math.PI * 2);
    gctx.fillStyle = grd; gctx.fill();

    // grilla (meridianos + paralelos)
    gctx.strokeStyle = 'rgba(31,216,255,0.18)';
    gctx.lineWidth = 0.6;
    gctx.beginPath();
    for (let lon = -180; lon < 180; lon += 30) {
        const a = []; for (let lat = -90; lat <= 90; lat += 4) a.push(lon, lat);
        drawFlat(a);
    }
    for (let lat = -60; lat <= 60; lat += 30) {
        const a = []; for (let lon = -180; lon <= 180; lon += 4) a.push(lon, lat);
        drawFlat(a);
    }
    gctx.stroke();

    // costas: primero halo ámbar grueso, después línea cyan fina (look files7)
    gctx.strokeStyle = 'rgba(255,153,0,0.35)';
    gctx.lineWidth = 2.2;
    gctx.beginPath();
    for (let i = 0; i < COAST.length; i++) drawFlat(COAST[i]);
    gctx.stroke();

    gctx.strokeStyle = 'rgba(0,230,255,0.95)';
    gctx.lineWidth = 1;
    gctx.beginPath();
    for (let i = 0; i < COAST.length; i++) drawFlat(COAST[i]);
    gctx.stroke();

    // limbo (borde brillante del globo)
    gctx.beginPath(); gctx.arc(cx, cy, R, 0, Math.PI * 2);
    gctx.lineWidth = 1.5;
    gctx.strokeStyle = 'rgba(31,216,255,0.9)';
    gctx.shadowColor = 'rgba(31,216,255,0.8)';
    gctx.shadowBlur = 16;
    gctx.stroke();
    gctx.shadowBlur = 0;

    gRot = (gRot + 0.45) % 360;            // velocidad de giro
    gRAF = requestAnimationFrame(globeFrame);
}
function startGlobe() {
    if (!globeSetup()) return;
    if (gRAF) cancelAnimationFrame(gRAF);
    gRAF = requestAnimationFrame(globeFrame);
}
function stopGlobe() { if (gRAF) { cancelAnimationFrame(gRAF); gRAF = null; } }

/* ---------- control del overlay + HUD (coordenadas/progreso) ---------- */
let globeActive = false, globeShownAt = 0, globeSafety = null, globeHud = null;
const GLOBE_MIN = 2500;
function showGlobe() {
    const o = document.getElementById('globe-overlay');
    if (!o) return;
    o.classList.remove('fade-out');
    o.classList.add('active');
    globeActive = true; globeShownAt = Date.now();

    const fill = document.getElementById('globe-progress-fill');
    const coords = document.getElementById('globe-coords');
    const status = document.getElementById('globe-status');
    if (fill) fill.style.width = '0%';
    if (status) status.textContent = 'TRIANGULANDO VECTOR GLOBAL // GEO-INTERCEPCIÓN';

    startGlobe();
    sfxUplink();

    // progreso "vivo": se acerca al 92% mientras dura el rastreo
    let p = 0;
    clearInterval(globeHud);
    globeHud = setInterval(() => {
        p += Math.max(0.4, (92 - p) * 0.05);
        if (fill) fill.style.width = Math.min(92, p).toFixed(1) + '%';
        if (coords) coords.textContent =
            `LAT: ${(Math.random() * 180 - 90).toFixed(4)}  LON: ${(Math.random() * 360 - 180).toFixed(4)}`;
        if (Math.random() > 0.82) scanPing();
    }, 110);

    clearTimeout(globeSafety);
    globeSafety = setTimeout(closeGlobe, 22000);   // watchdog
}
function closeGlobe() {
    if (!globeActive) return;
    const elapsed = Date.now() - globeShownAt;
    if (elapsed < GLOBE_MIN) { setTimeout(closeGlobe, GLOBE_MIN - elapsed); return; }

    clearInterval(globeHud); clearTimeout(globeSafety);
    const o = document.getElementById('globe-overlay');
    const fill = document.getElementById('globe-progress-fill');
    const status = document.getElementById('globe-status');
    if (fill) fill.style.width = '100%';
    if (status) status.textContent = 'BLOQUEO DE COORDENADAS CONFIRMADO ✔';
    scanPing(0); scanPing(0.12);

    setTimeout(() => {
        if (o) { o.classList.add('fade-out'); }
        setTimeout(() => {
            if (o) { o.classList.remove('active'); o.classList.remove('fade-out'); }
            globeActive = false; stopGlobe();
        }, 420);
    }, 350);
}

/* ====================== 3) MÁQUINA DE ESCRIBIR (carga "hacker") ======================
   Revela los paneles línea por línea y letra por letra, con sonido.
   Recibe una lista de ITEMS (no HTML crudo) para no romper etiquetas al tipear.
   Tipos de item:
     {t:'favicon', src, title}
     {t:'row', k, v, ok}
     {t:'desc', text}
     {t:'img', src}
     {t:'line', text, cls}
   ==================================================================== */

