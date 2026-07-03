async function rastrear() {
    const input = document.getElementById('target-search-input');
    let rawUrl = input.value.trim();

    if (!rawUrl) {
        log('SIN VECTOR // INGRESE UNA URL', 'err');
        return;
    }

    // Asegurar protocolo para que el parser URL no colapse
    if (!rawUrl.startsWith('http://') && !rawUrl.startsWith('https://')) {
        rawUrl = 'https://' + rawUrl;
    }

    if (rastreando) return;
    rastreando = true;

    log(`INTERCEPTANDO VECTOR: ${rawUrl} ...`);
    resetPanels(rawUrl);

    try {
        const host = new URL(rawUrl).hostname;
        let geoSuccess = false;

        // ====================================================================
        // FASE 1: DESPLIEGUE VISUAL FRONTEND (Efectos Tácticos Inmediatos)
        // ====================================================================

        // 1. Cargar captura visual del objetivo
        loadScreenshot(rawUrl);

        // 2. Inyectar datos de infraestructura
        document.getElementById('metrics-container').style.display = 'block';
        document.getElementById('stats-content').innerHTML = buildStatsHTML();
        document.getElementById('tech-content').innerHTML = buildTechHTML();
        document.getElementById('links-content').innerHTML = buildLinksHTML(host);

        // 3. Resolución IP, Geolocalización y Mapa
        const ip = await resolveIp(host);
        if (ip) {
            const geo = await fetchGeo(ip);
            if (geo) {
                const geoItems = buildGeoItems(geo);
                showItems('panel-meta', 'meta-content', geoItems, { append: false });
                if (geo.latitude && geo.longitude) {
                    setMarker(geo.latitude, geo.longitude, `<b>${host}</b><br>${ip}<br>${geo.city}, ${geo.country}`);
                    geoSuccess = true;
                }
            }
        }

        // 4. Extraer Metadatos (Título y Favicon)
        const meta = await fetchMeta(rawUrl);
        if (meta) {
            if (!geoSuccess) document.getElementById('meta-content').innerHTML = '';
            showItems('panel-meta', 'meta-content', meta, { append: true });
        }

        // ====================================================================
        // FASE 2: MOTOR BACKEND IA (Streaming SSE)
        // ====================================================================
        log(`SOLICITANDO ANÁLISIS TÁCTICO A GEMMA-4...`, 'orange');

        const response = await fetch('http://localhost:3000/api/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: rawUrl, aiResponse: true })
        });

        const initData = await response.json();
        if (!initData.jobId) throw new Error("El servidor no asignó un JobID");

        if (currentSSE) currentSSE.close();
        currentSSE = new EventSource(`http://localhost:3000/api/get-data/${initData.jobId}`);

        currentSSE.onmessage = (event) => {
            const payload = JSON.parse(event.data);

            if (payload.status === "DATA_RESPONSE") {
                log(`DATOS ESTRUCTURALES RECIBIDOS // ESPERANDO IA...`, 'ok');
                const rawData = payload.data;

                // Lectura de datos estructurales
                if (rawData && rawData.ipYRed && rawData.ipYRed.coordenadas) {
                    const red = rawData.ipYRed;

                    if (red.coordenadas.latitud && red.coordenadas.longitud) {
                        const locLabel = `<b>${host}</b><br>${red.ip}<br>${red.ciudad}, ${red.pais}`;
                        setMarker(red.coordenadas.latitud, red.coordenadas.longitud, locLabel);

                        const geoHtml = `
                            <div class="data-row"><span class="k">IP PÚBLICA</span><span class="v ok">${red.ip}</span></div>
                            <div class="data-row"><span class="k">PROVEEDOR (ISP)</span><span class="v">${red.proveedor_internet}</span></div>
                            <div class="data-row"><span class="k">UBICACIÓN</span><span class="v">${red.ciudad}, ${red.pais}</span></div>
                            <div class="data-row"><span class="k">COORDENADAS</span><span class="v ok">${red.coordenadas.latitud}, ${red.coordenadas.longitud}</span></div>
                        `;
                        document.getElementById('meta-content').innerHTML = geoHtml;
                    } else {
                        document.getElementById('meta-content').innerHTML = '<div class="err-line">COORDENADAS OFUSCADAS</div>';
                    }
                }
            }

            if (payload.status === "AI_RESPONSE") {
                log(`ANÁLISIS DE GEMMA-4 COMPLETADO`, 'ok');
                renderAIResponse(payload.aiResponse);
            }

            if (payload.status === "COMPLETE" || payload.status === "Error") {
                currentSSE.close();
                rastreando = false;
                if (typeof window.closeGlobe === 'function') window.closeGlobe();

                if (payload.status === "Error") {
                    log(`ABORTO DE OPERACIÓN // ${payload.message}`, 'err');
                } else {
                    log(`ENLACE CERRADO // OPERACIÓN COMPLETADA`, 'ok');
                }
            }
        };

        currentSSE.onerror = () => {
            currentSSE.close();
            rastreando = false;
            log(`PÉRDIDA DE SEÑAL SSE // CONEXIÓN CORTADA`, 'err');
            if (typeof window.closeGlobe === 'function') window.closeGlobe();
        };

    } catch (error) {
        console.error("[CTU ERROR]", error);
        log(`FALLO CRÍTICO // ${error.message}`, 'err');
        document.getElementById('meta-content').innerHTML = `<div class="err-line">ERROR DE CONEXIÓN TCP</div>`;
        rastreando = false;
        if (typeof window.closeGlobe === 'function') window.closeGlobe();
    }
}


/* ---------------------- RENDERIZADO DE PANELES ---------------------- */
