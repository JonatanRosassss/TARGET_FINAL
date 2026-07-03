const TYPE_CHAR = 13;       // ms por caracter
const TYPE_LINE_GAP = 110;  // pausa entre líneas
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function autoScroll(box) {
    const sc = box.closest('.scroll') || box;
    sc.scrollTop = sc.scrollHeight;
}

/* tipea un texto dentro de un nodo, con cursor y ticks de audio */
async function typeText(node, text, box) {
    text = String(text == null ? '' : text);
    const caret = document.createElement('span');
    caret.className = 'type-caret';
    caret.textContent = '▮';
    node.textContent = '';
    node.appendChild(caret);
    for (let i = 0; i < text.length; i++) {
        caret.insertAdjacentText('beforebegin', text[i]);
        if (i % 3 === 0) sfxType();
        if (i % 6 === 0) autoScroll(box);
        // los espacios y signos vuelan un poco más rápido
        await sleep(text[i] === ' ' ? TYPE_CHAR * 0.5 : TYPE_CHAR);
    }
    caret.remove();
}

/* construye el nodo contenedor de un item (sin el texto que se tipea) */
function buildItemNode(item) {
    if (item.t === 'favicon') {
        const wrap = document.createElement('div');
        wrap.className = 'favicon-line type-line-in';
        if (item.src) {
            const img = document.createElement('img');
            img.src = item.src; img.onerror = function () { this.style.display = 'none'; };
            wrap.appendChild(img);
        }
        const strong = document.createElement('strong');
        strong.style.color = 'var(--ctu-cyan)';
        wrap.appendChild(strong);
        return { node: wrap, target: strong, text: item.title || '' };
    }
    if (item.t === 'row') {
        const row = document.createElement('div');
        row.className = 'data-row type-line-in';
        const k = document.createElement('span'); k.className = 'k'; k.textContent = item.k;
        const v = document.createElement('span'); v.className = 'v' + (item.ok ? ' ok' : '');
        row.appendChild(k); row.appendChild(v);
        return { node: row, target: v, text: item.v || '—' };
    }
    if (item.t === 'desc') {
        const d = document.createElement('div');
        d.className = 'meta-desc type-line-in';
        return { node: d, target: d, text: item.text || '' };
    }
    if (item.t === 'img') {
        const img = document.createElement('img');
        img.className = 'meta-thumb type-line-in';
        img.src = item.src; img.onerror = function () { this.style.display = 'none'; };
        return { node: img, target: null, text: '' };   // imagen: sin tipeo
    }
    // 'line' genérica
    const ln = document.createElement('div');
    ln.className = (item.cls || 'idle-line') + ' type-line-in';
    return { node: ln, target: ln, text: item.text || '' };
}

/* revela una lista de items dentro de un panel, uno por uno */
async function typeItems(panelId, box, items, opts) {
    opts = opts || {};
    const panel = panelId ? document.getElementById(panelId) : null;
    if (panel) panel.classList.add('receiving');
    if (!opts.append) box.innerHTML = '';
    sfxPanelOpen();

    for (const item of (items || [])) {
        const built = buildItemNode(item);
        box.appendChild(built.node);
        autoScroll(box);
        if (built.target) {
            await typeText(built.target, built.text, box);
            sfxLineDone();
        } else {
            // imagen / bloque sin texto
            sfxLineDone();
            await sleep(180);
        }
        await sleep(TYPE_LINE_GAP);
    }

    if (panel) panel.classList.remove('receiving');
    sfxPanelDone();
    autoScroll(box);
}

/* expuesto para el flujo principal de rastreo */
window.typeItems = typeItems;
window.showGlobe = showGlobe;
window.closeGlobe = closeGlobe;
window.sfxBeep = sfxBeep;
window.sfxPanelDone = sfxPanelDone;

/* ====================== 4) ENGANCHE ====================== */
