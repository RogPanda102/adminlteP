<?php

// Mostrar únicamente para usuarios autenticados.
if (empty($_SESSION['logueado'])) {
    return;
}

?>

<div
    id="cronometro-sesion"
    class="cronometro-sesion"
    data-base-url="<?= htmlspecialchars(BASE_URL, ENT_QUOTES, 'UTF-8') ?>"
    data-tiempo-sesion="600"
>

    <!-- ESTADO MINIMIZADO: PANDA -->
    <button
        type="button"
        id="cronometro-panda"
        class="cronometro-panda"
        aria-label="Mostrar cronómetro de sesión"
        title="Mostrar cronómetro"
    >

        <img
            src="<?= BASE_URL ?>assets/img/logosvg/logo.svg"
            alt="PandaSoft"
        >

    </button>


    <!-- PANEL DEL CRONÓMETRO -->
    <div
        id="cronometro-panel"
        class="cronometro-panel"
        hidden
    >

        <!-- ENCABEZADO -->
        <div class="cronometro-encabezado">

            <div class="cronometro-identidad">

                <img
                    src="<?= BASE_URL ?>assets/img/logosvg/logo.svg"
                    alt="PandaSoft"
                >

                <div>

                    <span class="cronometro-titulo">
                        Sesión activa
                    </span>

                    <span
                        id="cronometro-estado"
                        class="cronometro-estado"
                    >
                        Tiempo restante
                    </span>

                </div>

            </div>

            <button
                type="button"
                id="cronometro-cerrar"
                class="cronometro-cerrar"
                aria-label="Minimizar cronómetro"
                title="Minimizar"
            >
                <i class="bi bi-dash-lg"></i>
            </button>

        </div>


        <!-- CONTADOR -->
        <div class="cronometro-contenido">

            <div
                id="cronometro-circulo"
                class="cronometro-circulo"
            >

                <div class="cronometro-circulo-interior">

                    <span
                        id="cronometro-tiempo"
                        class="cronometro-tiempo"
                    >
                        10:00
                    </span>

                    <span class="cronometro-etiqueta">
                        MIN : SEG
                    </span>

                </div>

            </div>


            <div
                id="cronometro-mensaje"
                class="cronometro-mensaje"
            >
                Tu sesión está activa.
            </div>

        </div>


        <!-- PIE -->
        <div class="cronometro-pie">

            <i class="bi bi-shield-check"></i>

            <span>
                Cierre automático por inactividad
            </span>

        </div>

    </div>

</div>