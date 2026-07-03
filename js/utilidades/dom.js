function log(msg, type) {
    const el = document.getElementById('search-log');
    el.textContent = msg;
    el.style.color = type === 'err' ? 'var(--ctu-red)' : type === 'ok' ? 'var(--ctu-green)' : 'var(--ctu-orange)';
}
function row(k, v, ok) { return `<div class="data-row"><span class="k">${k}</span><span class="v ${ok ? 'ok' : ''}">${v || '—'}</span></div>`; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function checkSearchEnter(e) { if (e.key === 'Enter') rastrear(); }

/* --- RENDERIZADO AISLADO PARA NO PISAR ESTRUCTURA HTML --- */
async function showItems(panelId, boxId, items, opts) {
    const box = document.getElementById(boxId);
    if (!box) return;
    if (window.typeItems) {
        await window.typeItems(panelId, box, items, opts);
    } else {
        const html = (items || []).map(itemToHtml).join('');
        if (opts && opts.append) box.insertAdjacentHTML('beforeend', html);
        else box.innerHTML = html;
    }
}

function itemToHtml(it) {
    if (it.t === 'favicon') return `<div class="favicon-line">${it.src ? `<img src="${esc(it.src)}" onerror="this.style.display='none'">` : ''}<strong style="color:var(--ctu-cyan)">${esc(it.title || '')}</strong></div>`;
    if (it.t === 'row') return row(it.k, esc(it.v), it.ok);
    if (it.t === 'desc') return `<div class="meta-desc">${esc(it.text || '')}</div>`;
    if (it.t === 'img') return `<img class="meta-thumb" src="${esc(it.src)}" onerror="this.style.display='none'">`;
    return `<div class="${it.cls || 'idle-line'}">${esc(it.text || '')}</div>`;
}

/* --- LÓGICA DE INYECCIÓN PURA (ARCHIVERO) --- */

