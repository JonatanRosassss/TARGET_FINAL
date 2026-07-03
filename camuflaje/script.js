/* ======================================================================
   PROTECTOR DE PANTALLA CAMUFLADO  ·  Modo integrado (iframe)
   ----------------------------------------------------------------------
   Corre DENTRO de un iframe embebido en Target Analyzer.
   No redirige a ningún lado: cuando el usuario mueve el mouse, toca la
   pantalla o pulsa una tecla, le avisa al sistema principal con
   postMessage({ tipo: "camuflaje-cerrar" }) y el sistema oculta el iframe.

   El detector de inactividad (8 s) vive en el sistema principal, en
   js/efectos/protector-pantalla.js
   ====================================================================== */

(function () {
    "use strict";

    // Pequeño margen tras aparecer, para no cerrarse por un evento residual.
    const ARMADO_MS = 400;
    const montado = Date.now();
    let avisado = false;

    function cerrar() {
        if (avisado) return;
        if (Date.now() - montado < ARMADO_MS) return;  // todavía "armándose"
        avisado = true;
        try {
            window.parent.postMessage({ tipo: "camuflaje-cerrar" }, "*");
        } catch (e) {
            /* si por algún motivo no hay padre, no hacemos nada */
        }
    }

    // Cualquier señal de actividad del operador cierra el protector.
    const eventos = ["mousemove", "mousedown", "keydown", "wheel", "touchstart"];
    eventos.forEach((ev) =>
        document.addEventListener(ev, cerrar, { passive: true })
    );

    // El sistema principal puede pedir un "rearme" al reabrirse el protector.
    window.addEventListener("message", (e) => {
        if (e.data && e.data.tipo === "camuflaje-rearmar") {
            avisado = false;
        }
    });

    // Reloj vivo en la barra de estado (ambientación SAP).
    function iniciarReloj() {
        const reloj = document.getElementById("reloj-sap");
        if (!reloj) return;
        const dos = (x) => String(x).padStart(2, "0");
        const tick = () => {
            const n = new Date();
            reloj.textContent = `${dos(n.getHours())}:${dos(n.getMinutes())}:${dos(n.getSeconds())}`;
        };
        tick();
        setInterval(tick, 1000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarReloj);
    } else {
        iniciarReloj();
    }
})();
