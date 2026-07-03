/**
 * Inicializa los módulos principales de la interfaz táctica 
 * tras validar las credenciales de acceso.
 */
function initializeSystem() {
    // Actualiza el mensaje de estado en la pantalla de login
    document.getElementById('login-status').textContent = 'DESENCRIPTANDO // ACCESO CONCEDIDO';
    
    setTimeout(() => {
        // Oculta la pantalla de acceso y transiciona a la vista del panel principal
        document.getElementById('system-terminal').classList.remove('terminal-login-mode');
        
        // Inicializa el mapa geográfico táctico
        initMap();
        
        // Corrige el tamaño de Leaflet para prevenir errores de renderizado en el contenedor
        setTimeout(() => { 
            map.invalidateSize(); 
        }, 200);
        
        // Establece el objetivo de rastreo por defecto e inicia el escaneo simulado
        const input = document.getElementById('target-search-input');
        input.value = 'https://www.wikipedia.org';
        
        setTimeout(rastrear, 600);
    }, 500);
}