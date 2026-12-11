document.addEventListener('DOMContentLoaded', () => {

    const widget = document.getElementById('cronometro-sesion');

    if (!widget) return;

    // =========================================
    // ELEMENTOS
    // =========================================

    const panda = document.getElementById('cronometro-panda');
    const panel = document.getElementById('cronometro-panel');
    const cerrar = document.getElementById('cronometro-cerrar');

    const tiempoElemento = document.getElementById('cronometro-tiempo');
    const estadoElemento = document.getElementById('cronometro-estado');
    const mensajeElemento = document.getElementById('cronometro-mensaje');
    const circulo = document.getElementById('cronometro-circulo');

    const BASE_URL = widget.dataset.baseUrl;
    const DURACION = parseInt(widget.dataset.tiempoSesion, 10) || 600;

    const URL_ESTADO = `${BASE_URL}sesion/estado`;
    const URL_LOGIN = `${BASE_URL}login?sesion_expirada=1`;

    const STORAGE_POSICION = 'pandasoft_cronometro_posicion';

    // =========================================
    // ESTADO
    // =========================================

    let tiempoRestante = DURACION;
    let ultimaConsulta = 0;

    let temporizador = null;
    let consultaEnCurso = false;
    let sesionExpirada = false;

    let arrastrando = false;
    let seMovio = false;

    let inicioX = 0;
    let inicioY = 0;
    let posicionX = 0;
    let posicionY = 0;

    const INTERVALO_CONSULTA = 10000;

    // =========================================
    // POSICIÓN GUARDADA
    // =========================================

    function cargarPosicion() {

        try {

            const posicion = JSON.parse(
                localStorage.getItem(STORAGE_POSICION)
            );

            if (
                posicion &&
                Number.isFinite(posicion.left) &&
                Number.isFinite(posicion.top)
            ) {

                widget.style.left = `${posicion.left}px`;
                widget.style.top = `${posicion.top}px`;

                widget.style.right = 'auto';
                widget.style.bottom = 'auto';

                limitarPosicion();

            }

        } catch (error) {

            console.warn('No se pudo recuperar la posición del panda.');

        }

    }
    // =========================================
    // ORIENTACIÓN INTELIGENTE DEL PANEL
    // =========================================

    function orientarPanel() {

        const rect = widget.getBoundingClientRect();

        const anchoPanel = Math.min(285, window.innerWidth - 30);
        const altoPanel = panel.offsetHeight || 350;

        const espacioDerecha = window.innerWidth - rect.right;
        const espacioIzquierda = rect.left;

        const espacioArriba = rect.top;
        const espacioAbajo = window.innerHeight - rect.bottom;

        panel.classList.remove(
            'abrir-izquierda',
            'abrir-derecha',
            'abrir-arriba',
            'abrir-abajo'
        );

        if (espacioDerecha >= anchoPanel + 12) {

            panel.classList.add('abrir-derecha');

        } else if (espacioIzquierda >= anchoPanel + 12) {

            panel.classList.add('abrir-izquierda');

        } else if (espacioArriba >= altoPanel + 12) {

            panel.classList.add('abrir-arriba');

        } else {

            panel.classList.add('abrir-abajo');

        }
    }

    function guardarPosicion() {

        const rect = widget.getBoundingClientRect();

        localStorage.setItem(
            STORAGE_POSICION,
            JSON.stringify({
                left: rect.left,
                top: rect.top
            })
        );

    }

    function limitarPosicion() {

        const rect = widget.getBoundingClientRect();

        const maxX = window.innerWidth - rect.width;
        const maxY = window.innerHeight - rect.height;

        const left = Math.max(
            0,
            Math.min(rect.left, maxX)
        );

        const top = Math.max(
            0,
            Math.min(rect.top, maxY)
        );

        widget.style.left = `${left}px`;
        widget.style.top = `${top}px`;

    }

    cargarPosicion();

    // =========================================
    // MOSTRAR / OCULTAR PANEL
    // =========================================

    function mostrarPanel() {

        if (sesionExpirada) return;

        panel.hidden = false;

        orientarPanel();

        panda.setAttribute('aria-expanded', 'true');

        // Consultar el servidor NO reinicia la actividad.
        consultarEstado();

    }

    function ocultarPanel() {

        panel.hidden = true;
        panda.setAttribute('aria-expanded', 'false');

    }

    panda.addEventListener('click', () => {

        if (seMovio) {
            seMovio = false;
            return;
        }

        if (panel.hidden) {
            mostrarPanel();
        } else {
            ocultarPanel();
        }

    });

    cerrar.addEventListener('click', ocultarPanel);

    // =========================================
    // FORMATO DEL TIEMPO
    // =========================================

    function formatoTiempo(segundos) {

        segundos = Math.max(0, segundos);

        const minutos = Math.floor(segundos / 60);
        const segundosRestantes = segundos % 60;

        return (
            String(minutos).padStart(2, '0') +
            ':' +
            String(segundosRestantes).padStart(2, '0')
        );

    }

    // =========================================
    // ACTUALIZAR INTERFAZ
    // =========================================

    function actualizarInterfaz() {

        const restante = Math.max(0, tiempoRestante);

        tiempoElemento.textContent = formatoTiempo(restante);

        const porcentaje = Math.max(
            0,
            Math.min(100, (restante / DURACION) * 100)
        );

        const grados = porcentaje * 3.6;

        circulo.style.setProperty(
            '--progreso',
            `${grados}deg`
        );

        widget.classList.remove(
            'estado-atencion',
            'estado-critico',
            'estado-expirada'
        );

        if (restante <= 0) {

            widget.classList.add('estado-expirada');

            estadoElemento.textContent = 'Sesión expirada';
            mensajeElemento.textContent = 'Tu sesión ha finalizado.';

            return;

        }

        if (restante <= 60) {

            widget.classList.add('estado-critico');

            estadoElemento.textContent = 'Expiración inminente';
            mensajeElemento.textContent =
                'Tu sesión está por cerrarse.';

        } else if (restante <= 180) {

            widget.classList.add('estado-atencion');

            estadoElemento.textContent = 'Tiempo de atención';
            mensajeElemento.textContent =
                'Tu sesión está por finalizar.';

        } else {

            estadoElemento.textContent = 'Tiempo restante';
            mensajeElemento.textContent =
                'Tu sesión finalizará al agotarse el tiempo.';

        }

    }

    // =========================================
    // EXPIRACIÓN
    // =========================================

    function finalizarSesion() {

        if (sesionExpirada) return;

        sesionExpirada = true;
        tiempoRestante = 0;

        actualizarInterfaz();

        clearInterval(temporizador);

        ocultarPanel();

        // Dar oportunidad al navegador de mostrar el cambio.
        setTimeout(() => {
            window.location.href = URL_LOGIN;
        }, 1200);

    }

    // =========================================
    // CONSULTAR ESTADO DEL SERVIDOR
    // =========================================

    async function consultarEstado() {

        if (consultaEnCurso || sesionExpirada) return;

        consultaEnCurso = true;

        try {

            const respuesta = await fetch(URL_ESTADO, {
                method: 'GET',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (respuesta.status === 401) {
                finalizarSesion();
                return;
            }

            if (!respuesta.ok) {
                throw new Error('No se pudo consultar la sesión.');
            }

            const datos = await respuesta.json();

            if (!datos.success || datos.expirada) {
                finalizarSesion();
                return;
            }

            tiempoRestante = Number(datos.tiempo_restante) || 0;

            ultimaConsulta = Date.now();

            actualizarInterfaz();

        } catch (error) {

            console.warn(
                'Error al consultar el estado de sesión:',
                error
            );

        } finally {

            consultaEnCurso = false;

        }

    }

    // =========================================
    // REGISTRAR ACTIVIDAD REAL
    // =========================================

    async function registrarActividad() {

        if (
            actividadEnCurso ||
            sesionExpirada ||
            panel.hidden === false
        ) {
            return;
        }

        actividadEnCurso = true;

        try {

            const respuesta = await fetch(URL_ACTIVIDAD, {
                method: 'POST',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: {
                    'Accept': 'application/json'
                }
            });

            if (respuesta.status === 401) {
                finalizarSesion();
                return;
            }

            if (!respuesta.ok) {
                throw new Error('No se pudo registrar la actividad.');
            }

            const datos = await respuesta.json();

            if (!datos.success) {
                finalizarSesion();
                return;
            }

            tiempoRestante = Number(datos.tiempo_restante) || DURACION;

            ultimaActividad =
                Number(datos.ultima_actividad) * 1000;

            ultimaConsulta = Date.now();

            actualizarInterfaz();

        } catch (error) {

            console.warn(
                'Error al registrar actividad:',
                error
            );

        } finally {

            actividadEnCurso = false;

        }

    }

    // =========================================
    // DETECTAR ACTIVIDAD DEL USUARIO
    // =========================================

    function detectarActividad(evento) {

        if (sesionExpirada) return;

        // Ignorar actividad sobre el propio cronómetro.
        if (widget.contains(evento.target)) return;

        const ahora = Date.now();

        ultimaInteraccion = ahora;

        // Evitar enviar solicitudes continuamente.
        if (ahora - ultimaConsulta >= INTERVALO_ACTIVIDAD) {
            registrarActividad();
        }

    }

    // =========================================
    // CUENTA REGRESIVA LOCAL
    // =========================================

    function iniciarContador() {

        temporizador = setInterval(() => {

            if (sesionExpirada) return;

            const ahora = Date.now();

            // Actualizar el contador usando el reloj local.
            if (tiempoRestante > 0) {
                tiempoRestante = Math.max(
                    0,
                    tiempoRestante - 1
                );
            }

            actualizarInterfaz();

            // Consultar al servidor periódicamente.
            if (
                ahora - ultimaConsulta >= INTERVALO_CONSULTA
            ) {
                consultarEstado();
            }

            // Si se agotó el tiempo local, verificar servidor.
            if (tiempoRestante <= 0) {
                consultarEstado();
            }

        }, 1000);

    }

    // =========================================
    // ARRASTRAR PANDA MINIMIZADO
    // =========================================

    panda.addEventListener('pointerdown', evento => {

        if (!panel.hidden || sesionExpirada) return;

        arrastrando = true;
        seMovio = false;

        inicioX = evento.clientX;
        inicioY = evento.clientY;

        const rect = widget.getBoundingClientRect();

        posicionX = rect.left;
        posicionY = rect.top;

        panda.setPointerCapture(evento.pointerId);

    });

    panda.addEventListener('pointermove', evento => {

        if (!arrastrando || !panel.hidden) return;

        const diferenciaX = evento.clientX - inicioX;
        const diferenciaY = evento.clientY - inicioY;

        if (
            Math.abs(diferenciaX) > 5 ||
            Math.abs(diferenciaY) > 5
        ) {
            seMovio = true;
        }

        if (!seMovio) return;

        const maxX = window.innerWidth - widget.offsetWidth;
        const maxY = window.innerHeight - widget.offsetHeight;

        const nuevaX = Math.max(
            0,
            Math.min(posicionX + diferenciaX, maxX)
        );

        const nuevaY = Math.max(
            0,
            Math.min(posicionY + diferenciaY, maxY)
        );

        widget.style.left = `${nuevaX}px`;
        widget.style.top = `${nuevaY}px`;

        widget.style.right = 'auto';
        widget.style.bottom = 'auto';

    });

    function terminarArrastre() {

        if (!arrastrando) return;

        arrastrando = false;

        if (seMovio) {
            guardarPosicion();
        }

    }

    panda.addEventListener('pointerup', terminarArrastre);
    panda.addEventListener('pointercancel', terminarArrastre);

    // =========================================
    // AJUSTAR POSICIÓN AL CAMBIAR TAMAÑO
    // =========================================

    window.addEventListener('resize', () => {

        if (widget.style.left !== '') {
            limitarPosicion();
            guardarPosicion();
        }

        if (!panel.hidden) {
            orientarPanel();
        }

    });

    // =========================================
    // SINCRONIZAR AL VOLVER A LA PESTAÑA
    // =========================================

    document.addEventListener('visibilitychange', () => {

        if (!document.hidden) {
            consultarEstado();
        }

    });

    // =========================================
    // INICIAR
    // =========================================

    consultarEstado();

    iniciarContador();

});