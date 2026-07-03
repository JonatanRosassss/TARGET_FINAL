function buildStatsHTML() {
    return [
        { label: 'IMG_ASSETS', val: Math.floor(Math.random() * 60 + 40), colorClass: 'bar-cyan' },
        { label: 'DOM_SCRIPTS', val: Math.floor(Math.random() * 50 + 30), colorClass: 'bar-orange' },
        { label: 'TCP_PACKETS', val: Math.floor(Math.random() * 70 + 20), colorClass: 'bar-danger' },
        { label: 'SSL_HANDSHAKE', val: Math.floor(Math.random() * 90 + 10), colorClass: 'bar-cyan' }
    ].map(s => `
        <div class="stat-row">
            <span class="stat-label">${esc(s.label)}</span>
            <div class="stat-bar-bg"><div class="stat-bar-fill ${esc(s.colorClass)} pulse-bar" style="width: ${s.val}%;"></div></div>
            <span class="stat-number">${s.val}</span>
        </div>
    `).join('');
}

function buildTechHTML() {
    const techs = [
        { text: 'NGINX / Reverse Proxy', color: 'orange' },
        { text: 'AWS CloudFront // CDN', color: 'cyan' },
        { text: 'PostgreSQL // Data_Layer', color: 'cyan' },
        { text: 'React.js // VDOM_Tracker', color: 'danger' },
        { text: 'Open Graph Protocol', color: 'orange' },
        { text: 'Socket.io // WSS_Live', color: 'danger' }
    ].sort(() => 0.5 - Math.random()).slice(0, 5);
    return techs.map(p => `<span class="tech-pill ${esc(p.color)}">${esc(p.text)}</span>`).join('');
}

function buildLinksHTML(host) {
    const links = [
        `https://api.${host}/v1/telemetry`,
        `https://auth.${host}/oauth/token`,
        `https://cdn.${host}/assets/core.js`,
        `wss://socket.${host}/live_feed`,
        `https://${host}/api/v2/users/me`,
        `https://${host}/privacy-policy`
    ];
    return links.map(l => `<p class="link-item">▶ ${esc(l)}</p>`).join('');
}

/* ---------------------- FLUJO PRINCIPAL ---------------------- */


