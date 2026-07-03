async function fetchMeta(url) {
    try {
        const r = await fetch('https://api.microlink.io/?url=' + encodeURIComponent(url) + '&meta=true');
        const j = await r.json();
        if (j.status !== 'success') throw new Error('no data');
        const d = j.data;
        const items = [];
        if (d.logo && d.logo.url) items.push({ t: 'favicon', src: d.logo.url, title: d.title || d.url });
        items.push({ t: 'row', k: 'TÍTULO', v: d.title });
        items.push({ t: 'row', k: 'EDITOR', v: d.publisher });
        items.push({ t: 'row', k: 'URL', v: d.url });
        if (d.description) items.push({ t: 'desc', text: d.description });
        if (d.image && d.image.url) items.push({ t: 'img', src: d.image.url });
        return items;
    } catch (e) { return null; }
}

async function resolveIp(host) {
    try {
        const r = await fetch('https://dns.google/resolve?name=' + encodeURIComponent(host) + '&type=A');
        const j = await r.json();
        const a = (j.Answer || []).find(x => x.type === 1);
        return a ? a.data : null;
    } catch { return null; }
}

async function fetchGeo(ip) {
    try {
        const r1 = await fetch('https://ipwho.is/' + ip);
        if (r1.ok) {
            const j1 = await r1.json();
            if (j1.success) return j1;
        }
    } catch(e) { console.warn("CTU_WARN: Nodo A bloqueado, redirigiendo a Nodo B..."); }

    // NODO B: geojs.io (Alta disponibilidad, sin rate limits estrictos)
    try {
        const r2 = await fetch('https://get.geojs.io/v1/ip/geo/' + ip + '.json');
        if (r2.ok) {
            const j2 = await r2.json();
            if (j2.latitude && j2.longitude) {
                return {
                    isp: j2.organization_name || j2.organization || 'ISP Desconocido',
                    country: j2.country,
                    city: j2.city,
                    region: j2.region,
                    latitude: j2.latitude,
                    longitude: j2.longitude
                };
            }
        }
    } catch(e) { console.warn("CTU_WARN: Nodo B bloqueado, redirigiendo a Nodo C..."); }

    // NODO C: ipapi.co (Respaldo final)
    try {
        const r3 = await fetch('https://ipapi.co/' + ip + '/json/');
        if (r3.ok) {
            const j3 = await r3.json();
            if (j3.latitude && j3.longitude) {
                return {
                    isp: j3.org || 'ISP Desconocido',
                    country: j3.country_name,
                    city: j3.city,
                    region: j3.region,
                    latitude: j3.latitude,
                    longitude: j3.longitude
                };
            }
        }
    } catch(e) { console.error("CTU_ERROR: Todos los nodos de geolocalización fallaron."); }

    return null;
}

function buildGeoItems(j) {
    const c = j.connection || {};
    return [
        { t: 'row', k: 'PROVEEDOR (ISP)', v: j.isp || c.isp },
        { t: 'row', k: 'PAÍS', v: (j.flag && j.flag.emoji ? j.flag.emoji + ' ' : '') + (j.country || '') },
        { t: 'row', k: 'CIUDAD / REGIÓN', v: [j.city, j.region].filter(Boolean).join(' / ') },
        { t: 'row', k: 'COORDENADAS', v: j.latitude + ', ' + j.longitude, ok: true },
    ];
}
