

(function () {
    "use strict";

    // Segundos de inactividad antes de que aparezca el protector.
    const INACTIVIDAD_MS = 12000;

    // ¿Al volver, forzar la pantalla de login (modo "bloqueo")?
    //   false -> vuelve exactamente a donde estabas (comportamiento de
    //            protector de pantalla clásico). RECOMENDADO para demos.
    //   true  -> vuelve al login y hay que "desencriptar" de nuevo
    //            (modo pantalla de bloqueo / privacidad).
    const VOLVER_A_LOGIN = false;
    /* ----------------------------------------------------------- */

    const iframe = document.getElementById("protector-camuflaje");
    if (!iframe) return;

    let temporizador = null;
    let mostrando = false;

    const EVENTOS = [
        "mousemove", "mousedown", "keydown",
        "wheel", "touchstart", "touchmove", "scroll"
    ];

    function activar() {
        if (mostrando) return;
        mostrando = true;
        clearTimeout(temporizador);

        try {
            iframe.contentWindow &&
                iframe.contentWindow.postMessage({ tipo: "camuflaje-rearmar" }, "*");
        } catch (e) { /* ignore */ }

        iframe.classList.add("activo");
    }

    /* -------- Ocultar el protector -------- */
    function desactivar() {
        if (!mostrando) return;
        mostrando = false;
        iframe.classList.remove("activo");

        if (VOLVER_A_LOGIN) volverALogin();

        // Reiniciamos la cuenta regresiva.
        reiniciarTemporizador();
    }

    /* -------- Volver a la pantalla de login (modo bloqueo) -------- */
    function volverALogin() {
        const terminal = document.getElementById("system-terminal");
        if (terminal) terminal.classList.add("terminal-login-mode");

        const estado = document.getElementById("login-status");
        if (estado) estado.textContent = "SISTEMA EN ESPERA // PRESIONE PARA DESENCRIPTAR";
    }

    /* -------- Temporizador de inactividad -------- */
    function reiniciarTemporizador() {
        clearTimeout(temporizador);
        temporizador = setTimeout(activar, INACTIVIDAD_MS);
    }

    // Al detectar actividad: si el protector está visible -> lo cerramos;
    // si no -> solo reiniciamos la cuenta regresiva.
    function alHaberActividad() {
        if (mostrando) {
            desactivar();
        } else {
            reiniciarTemporizador();
        }
    }

    EVENTOS.forEach((ev) =>
        window.addEventListener(ev, alHaberActividad, { passive: true })
    );

    // El iframe avisa cuando el usuario interactuó adentro del protector.
    window.addEventListener("message", (e) => {
        if (e.data && e.data.tipo === "camuflaje-cerrar") {
            desactivar();
        }
    });

    // Si la pestaña pierde el foco, no queremos que salte encima.
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            clearTimeout(temporizador);
        } else if (!mostrando) {
            reiniciarTemporizador();
        }
    });

    // Arranque
    reiniciarTemporizador();
})();
