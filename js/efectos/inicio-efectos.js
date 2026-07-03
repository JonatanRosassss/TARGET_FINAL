const _rastrear = window.rastrear;
if (typeof _rastrear === 'function') {
    window.rastrear = function () {
        initAudio();
        const raw = (document.getElementById('target-search-input').value || '').trim();
        let valid = false;
        if (raw) { try { new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw); valid = true; } catch (e) { valid = false; } }
        if (valid) { sfxSearch(); showGlobe(); }
        return _rastrear.apply(this, arguments);
    };
}
function wireEffects() {
    const btnLogin = document.getElementById('btn-decrypt');
    if (btnLogin) btnLogin.addEventListener('click', () => { initAudio(); sfxBoot(); });
    const btnSearch = document.getElementById('btn-search-target');
    if (btnSearch) btnSearch.addEventListener('click', initAudio);
    const inp = document.getElementById('target-search-input');
    if (inp) inp.addEventListener('keydown', initAudio);
    // El globo ahora se cierra explícitamente al terminar la cascada de paneles
    // (ver final de rastrear() en js/funcionalidades/rastreo.js). El watchdog interno es el respaldo.
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireEffects);
else wireEffects();
