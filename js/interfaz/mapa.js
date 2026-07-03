function initMap() {
    if (map) return;
    map = L.map('map-tactico', { zoomControl: false, attributionControl: false }).setView([-34.6081, -58.3816], 3);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd' }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);
}

function setMarker(lat, lng, label) {
    if (!map) return;
    if (marker) map.removeLayer(marker);
    const icon = L.divIcon({ className: 'ctu-marker', html: '<div class="ping"></div>', iconSize: [14, 14] });
    marker = L.marker([lat, lng], { icon }).addTo(map).bindPopup(label).openPopup();
    map.flyTo([lat, lng], 15, { duration: 1.6 });
}
