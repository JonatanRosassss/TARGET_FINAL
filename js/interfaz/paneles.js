function renderPanelMeta(data) {
    const metaBox = document.getElementById('meta-content');
    const statsBox = document.getElementById('stats-content');
    const metricsContainer = document.getElementById('metrics-container');

    let metaHTML = "";
    if (data.ip) metaHTML += row('IP PÚBLICA', data.ip, true);
    if (data.pais) metaHTML += row('PAÍS', data.pais);
    if (data.proveedor_internet) metaHTML += row('PROVEEDOR', data.proveedor_internet);
    if (data.metricas && data.metricas.h1) metaHTML += row('TÍTULO PRINCIPAL', data.metricas.h1);

    metaBox.innerHTML = metaHTML || '<div class="idle-line">SIN METADATOS DISPONIBLES</div>';

    if (data.metricas) {
        metricsContainer.style.display = 'block';

        const statKeys = ['imagenes', 'parrafos', 'divisiones', 'secciones'];
        let statsHTML = "";

        statKeys.forEach((key, index) => {
            if (data.metricas[key] !== undefined) {
                const color = (index % 2 === 0) ? 'bar-cyan' : 'bar-orange'; // Alternar colores
                const percentage = Math.min(data.metricas[key] * 2, 100); // Falsa normalización visual

                statsHTML += `
                    <div class="stat-row">
                        <span class="stat-label">${key.toUpperCase()}</span>
                        <div class="stat-bar-bg">
                            <div class="stat-bar-fill ${color} pulse-bar" style="width: ${percentage}%;"></div>
                        </div>
                        <span class="stat-number">${data.metricas[key]}</span>
                    </div>
                `;
            }
        });
        statsBox.innerHTML = statsHTML;
    } else {
        metricsContainer.style.display = 'none';
    }
}

function renderPanelInfra(data) {
    const techBox = document.getElementById('tech-content');
    const linksBox = document.getElementById('links-content');

    if (data.tecnologia && data.tecnologia.detecciones && data.tecnologia.detecciones.length > 0) {
        const pillsHTML = data.tecnologia.detecciones.map(det => {
            let color = 'cyan';
            if (det.tipo === 'lenguaje_backend') color = 'orange';
            if (det.tipo === 'cdn') color = 'danger';

            return `<span class="tech-pill ${color}" title="${det.evidencia}">${esc(det.tecnologia)}</span>`;
        }).join('');
        techBox.innerHTML = pillsHTML;
    } else {
        techBox.innerHTML = '<span class="idle-line">SIN TECNOLOGÍAS DETECTADAS</span>';
    }

    if (data.enlaces && data.enlaces.length > 0) {
        const linksHTML = data.enlaces.slice(0, 25).map(link =>
            `<p class="link-item">▶ ${esc(link)}</p>`
        ).join('');
        linksBox.innerHTML = linksHTML;
    } else {
        linksBox.innerHTML = '<span class="idle-line">SIN ENLACES DETECTADOS</span>';
    }
}


function resetPanels(host) {
    const shotStatus = document.getElementById('shot-status');
    shotStatus.textContent = 'CAPTURANDO SEÑAL VISUAL...';
    shotStatus.style.color = 'var(--ctu-orange)';
    document.getElementById('shot-img').style.display = 'none';
    const shotPanel = document.getElementById('panel-shot');
    if (shotPanel) shotPanel.classList.add('receiving');

    // NUEVO: Limpieza del contenedor de resplandor
    const shotWrap = document.getElementById('shot-wrap');
    if(shotWrap) shotWrap.classList.remove('active-glow');

    document.getElementById('meta-content').innerHTML = `<div class="loading-line blink">EXTRAYENDO METADATOS DE ${esc(host)}...</div>`;
    document.getElementById('metrics-container').style.display = 'none';
    document.getElementById('tech-content').innerHTML = '<div class="loading-line blink">ANALIZANDO NODOS...</div>';
    document.getElementById('links-content').innerHTML = '<div class="loading-line blink">RASTREANDO ENLACES...</div>';

    // NUEVO: Reseteo de la ventana IA
    document.getElementById('ai-container').style.display = 'none';
    document.getElementById('ai-content').innerHTML = '';

}

function loadScreenshot(url) {
   const img = document.getElementById('shot-img');
    const status = document.getElementById('shot-status');
    const panel = document.getElementById('panel-shot');
    const src = 'https://image.thum.io/get/width/1280/crop/900/noanimate/' + url;

    const wrap = document.getElementById('shot-wrap'); // NUEVO
    img.onload = () => {
        img.style.display = 'block';
        status.textContent = 'CAPTURA INTERCEPTADA // ' + new Date().toLocaleTimeString();
        status.style.color = 'var(--ctu-green)';
        if (panel) panel.classList.remove('receiving');
        if(wrap) wrap.classList.add('active-glow'); // NUEVO
        if (window.sfxPanelDone) window.sfxPanelDone();
    };
    img.onerror = () => {
        status.textContent = 'SEÑAL VISUAL BLOQUEADA // OBJETIVO PROTEGIDO';
        status.style.color = 'var(--ctu-red)';
        if (panel) panel.classList.remove('receiving');
        if (window.sfxBeep) window.sfxBeep();
    };
    img.src = src;
}


function renderAIResponse(iaText) {
    const aiContainer = document.getElementById('ai-container');
    const aiContent = document.getElementById('ai-content');

    aiContainer.style.display = 'flex'; // Mostrar la tarjeta

    // Dividimos la respuesta de la IA por saltos de línea para pasárselo al motor de tipeo
    const lineas = iaText.split('\n').filter(line => line.trim() !== '');

    // Formateamos los items para la función window.typeItems()
    const itemsParaTipear = lineas.map(linea => {
        return { t: 'line', text: linea, cls: 'v ok' };
    });

    // Delegamos la animación visual
    if (window.typeItems) {
        window.typeItems(null, aiContent, itemsParaTipear, { append: false });
    } else {
        // Fallback si no cargó efectos.js
        aiContent.innerText = iaText;
    }
}
