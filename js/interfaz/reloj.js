function tick() {
    const n = new Date();
    const p = (x) => String(x).padStart(2, '0');
    const el = document.getElementById('ctu-timer');
    if (el) el.textContent = `[ ${p(n.getHours())}:${p(n.getMinutes())}:${p(n.getSeconds())} ]`;
}
setInterval(tick, 1000); tick();



