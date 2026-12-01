(() => {
    'use strict';

    const wrapper = document.getElementById('navbar-busqueda-global');
    const toggle = document.getElementById('navbar-busqueda-toggle');
    const panel = document.getElementById('navbar-busqueda-panel');
    const input = document.getElementById('input-busqueda-global');
    const closeButton = document.getElementById('navbar-busqueda-cerrar');
    const form = document.getElementById('form-busqueda-global');
    const resultados = document.getElementById('resultados-busqueda-global');

    if (
        !wrapper ||
        !toggle ||
        !panel ||
        !input ||
        !closeButton ||
        !form ||
        !resultados
    ) {
        return;
    }

    let temporizador = null;
    let controladorPeticion = null;
    let ultimaBusqueda = 0;
    let registrosActuales = [];
    let filtroActual = 'todo';

    const MODULOS = [
        { clave: 'cotizacion', nombre: 'Cotización' },
        { clave: 'adjudicado', nombre: 'Adjudicado' },
        { clave: 'servicio', nombre: 'Servicio' }
    ];

    let modalDetalle = null;
    let modalDetalleInstancia = null;
    let registroExpedienteActual = null;

    // =========================================
    // ABRIR Y CERRAR BÚSQUEDA
    // =========================================

    function abrirBusqueda() {
        wrapper.classList.add('is-open');

        toggle.setAttribute('aria-expanded', 'true');
        toggle.setAttribute('aria-label', 'Cerrar búsqueda global');

        panel.setAttribute('aria-hidden', 'false');

        input.focus();

        if (input.value.trim().length >= 2) {
            buscar(input.value.trim());
        }
    }

    function cerrarBusqueda() {
        wrapper.classList.remove('is-open');

        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir búsqueda global');

        panel.setAttribute('aria-hidden', 'true');

        clearTimeout(temporizador);
    }

    toggle.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (wrapper.classList.contains('is-open')) {
            cerrarBusqueda();
        } else {
            abrirBusqueda();
        }
    });

    closeButton.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        cerrarBusqueda();
    });

    document.addEventListener('click', (event) => {
        const rutaEvento = event.composedPath();

        if (
            rutaEvento.includes(wrapper) ||
            rutaEvento.includes(resultados)
        ) {
            return;
        }

        cerrarBusqueda();
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            wrapper.classList.contains('is-open')
        ) {
            cerrarBusqueda();
            toggle.focus();
        }
    });

    // =========================================
    // ELEMENTOS Y MENSAJES
    // =========================================

    function crearElemento(etiqueta, clase, texto) {
        const elemento = document.createElement(etiqueta);

        if (clase) {
            elemento.className = clase;
        }

        elemento.textContent = texto ?? '';

        return elemento;
    }

    function mostrarMensaje(mensaje, tipo = 'info') {
        resultados.replaceChildren();

        const elemento = crearElemento(
            'div',
            `busqueda-global-mensaje text-${tipo}`,
            mensaje
        );

        elemento.setAttribute('role', 'status');

        resultados.appendChild(elemento);
        resultados.hidden = false;
    }

    // =========================================
    // FILTROS
    // =========================================

    function obtenerModulos(registro) {
        if (Array.isArray(registro.modulos)) {
            return registro.modulos;
        }

        if (registro.tipo) {
            return [registro.tipo];
        }

        return [];
    }

    function contarPorModulo(registros, nombreModulo) {
        return registros.filter((registro) =>
            obtenerModulos(registro).includes(nombreModulo)
        ).length;
    }

    function crearFiltros() {
        const filtros = crearElemento(
            'div',
            'busqueda-global-filtros'
        );

        filtros.setAttribute('role', 'tablist');
        filtros.setAttribute('aria-label', 'Filtrar resultados');

        const opciones = [
            { id: 'todo', texto: 'Todo' },
            {
                id: 'cotizacion',
                texto: 'Cotizaciones',
                modulo: 'Cotización'
            },
            {
                id: 'adjudicado',
                texto: 'Adjudicaciones',
                modulo: 'Adjudicado'
            },
            {
                id: 'servicio',
                texto: 'Servicios',
                modulo: 'Servicio'
            }
        ];

        opciones.forEach((opcion) => {
            const cantidad = opcion.modulo
                ? contarPorModulo(registrosActuales, opcion.modulo)
                : registrosActuales.length;

            const boton = document.createElement('button');

            boton.type = 'button';
            boton.className = 'busqueda-global-filtro';

            if (filtroActual === opcion.id) {
                boton.classList.add('active');
            }

            boton.setAttribute('role', 'tab');
            boton.setAttribute(
                'aria-selected',
                filtroActual === opcion.id ? 'true' : 'false'
            );

            boton.append(
                crearElemento(
                    'span',
                    'busqueda-global-filtro-texto',
                    opcion.texto
                ),
                crearElemento(
                    'span',
                    'busqueda-global-filtro-contador',
                    String(cantidad)
                )
            );

            boton.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();

                filtroActual = opcion.id;
                dibujarResultados();
            });

            filtros.appendChild(boton);
        });

        return filtros;
    }

    // =========================================
    // TARJETAS CLICABLES
    // =========================================

    function crearTarjeta(registro) {
        const tarjeta = crearElemento(
            'article',
            'busqueda-global-resultado'
        );

        tarjeta.setAttribute('role', 'button');
        tarjeta.setAttribute('tabindex', '0');
        tarjeta.setAttribute(
            'aria-label',
            `Consultar expediente ${registro.folio || 'sin folio'}`
        );
        tarjeta.setAttribute('title', 'Ver expediente completo');

        const folio = crearElemento(
            'div',
            'busqueda-global-resultado-folio',
            registro.folio ? String(registro.folio) : 'Sin folio'
        );

        const detalles = crearElemento(
            'div',
            'busqueda-global-resultado-detalles'
        );

        detalles.append(
            crearElemento(
                'div',
                'busqueda-global-resultado-req',
                `Requisición: ${registro.req || 'Sin requisición'}`
            ),
            crearElemento(
                'div',
                'busqueda-global-resultado-anio',
                `Año: ${registro.anio || 'Sin año'}`
            )
        );

        const modulos = obtenerModulos(registro);

        if (modulos.length) {
            detalles.appendChild(
                crearElemento(
                    'div',
                    'small text-muted mt-1',
                    `Etapas: ${modulos.join(' · ')}`
                )
            );
        }

        tarjeta.append(folio, detalles);

        tarjeta.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            abrirDetalle(registro);
        });

        tarjeta.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                event.stopPropagation();
                abrirDetalle(registro);
            }
        });

        return tarjeta;
    }

    // =========================================
    // DIBUJAR RESULTADOS
    // =========================================

    function dibujarResultados() {
        resultados.replaceChildren();
        resultados.hidden = false;

        resultados.appendChild(crearFiltros());

        let registrosFiltrados = registrosActuales;

        if (filtroActual !== 'todo') {
            const modulo = MODULOS.find(
                (item) => item.clave === filtroActual
            );

            registrosFiltrados = registrosActuales.filter((registro) =>
                modulo &&
                obtenerModulos(registro).includes(modulo.nombre)
            );
        }

        resultados.appendChild(
            crearElemento(
                'div',
                'busqueda-global-resumen',
                `${registrosFiltrados.length} ${
                    registrosFiltrados.length === 1
                        ? 'registro encontrado'
                        : 'registros encontrados'
                }`
            )
        );

        if (!registrosFiltrados.length) {
            resultados.appendChild(
                crearElemento(
                    'div',
                    'busqueda-global-mensaje',
                    'No hay resultados en este módulo.'
                )
            );

            return;
        }

        const lista = crearElemento(
            'div',
            'busqueda-global-lista'
        );

        registrosFiltrados.forEach((registro) => {
            lista.appendChild(crearTarjeta(registro));
        });

        resultados.appendChild(lista);
    }

    function mostrarResultados(registros) {
        registrosActuales = Array.isArray(registros) ? registros : [];
        filtroActual = 'todo';

        if (!registrosActuales.length) {
            resultados.replaceChildren();

            resultados.appendChild(
                crearElemento(
                    'div',
                    'busqueda-global-mensaje',
                    'No se encontraron coincidencias.'
                )
            );

            resultados.hidden = false;
            return;
        }

        dibujarResultados();
    }

    // =========================================
    // MODAL DE DETALLE
    // =========================================

    function obtenerModalDetalle() {
        if (modalDetalle && modalDetalleInstancia) {
            return modalDetalle;
        }

        if (!window.bootstrap || !window.bootstrap.Modal) {
            throw new Error(
                'Bootstrap Modal no está disponible. Verifica que Bootstrap JS esté cargado.'
            );
        }

        modalDetalle = document.createElement('div');
        modalDetalle.className = 'modal fade';
        modalDetalle.id = 'modal-detalle-busqueda-global';
        modalDetalle.tabIndex = -1;
        modalDetalle.setAttribute('aria-hidden', 'true');
        modalDetalle.setAttribute(
            'aria-labelledby',
            'titulo-detalle-busqueda-global'
        );

        modalDetalle.innerHTML = `
            <div class="modal-dialog modal-dialog-scrollable modal-detalle-responsive">
                <div class="modal-content">
                    <div class="modal-header">
                        <div class="min-width-0">
                            <h5 class="modal-title" id="titulo-detalle-busqueda-global">
                                Expediente
                            </h5>
                            <div id="subtitulo-detalle-busqueda-global"
                                class="small text-muted mt-1">
                                Información relacionada
                            </div>
                        </div>

                        <button type="button"
                                class="btn-close"
                                data-bs-dismiss="modal"
                                aria-label="Cerrar"></button>
                    </div>

                    <div class="modal-body" id="contenido-detalle-busqueda-global">
                    </div>

                    <div class="modal-footer">

                        <button type="button"
                                class="btn btn-primary"
                                id="btn-descargar-expediente"
                                disabled>
                            <i class="bi bi-file-earmark-zip me-1"></i>
                            Descargar expediente ZIP
                        </button>

                        <button type="button"
                                class="btn btn-secondary"
                                data-bs-dismiss="modal">
                            Cerrar
                        </button>

                    </div>
                </div>
            </div>
        `;

        // Estilos responsive del modal
        const estilos = document.createElement('style');

        estilos.textContent = `
            #modal-detalle-busqueda-global .modal-dialog {
                width: 80vw;
                max-width: 80vw;
                height: 80vh;
                max-height: 80vh;
                margin: 10vh auto;
            }

            #modal-detalle-busqueda-global .modal-content {
                height: 100%;
            }

            #modal-detalle-busqueda-global .modal-body {
                overflow-y: auto;
            }

            #modal-detalle-busqueda-global .modal-header {
                gap: 12px;
            }

            #modal-detalle-busqueda-global .modal-title {
                overflow-wrap: anywhere;
            }

            #modal-detalle-busqueda-global .min-width-0 {
                min-width: 0;
            }
                            /* =========================================
               INDICADOR DE PROGRESO DEL EXPEDIENTE
            ========================================= */

            #modal-detalle-busqueda-global .expediente-resumen {
                padding: 14px 16px;
                margin-bottom: 1.25rem;
                border: 1px solid #cfe2ff;
                border-radius: 10px;
                background: #f4f8ff;
            }

            #modal-detalle-busqueda-global .expediente-resumen-encabezado {
                display: flex;
                align-items: center;
                justify-content: space-between;
                flex-wrap: wrap;
                gap: 8px;
                margin-bottom: 18px;
            }

            #modal-detalle-busqueda-global .expediente-resumen-titulo {
                font-weight: 700;
                color: #174785;
                margin: 0;
            }

            #modal-detalle-busqueda-global .expediente-resumen-subtitulo {
                color: #64748b;
                font-size: 0.8rem;
            }

            #modal-detalle-busqueda-global .expediente-etapa-actual {
                font-size: 0.75rem;
                font-weight: 600;
                padding: 6px 10px;
                border-radius: 20px;
                background: #0d6efd;
                color: #fff;
            }

            #modal-detalle-busqueda-global .expediente-progreso {
                display: flex;
                align-items: flex-start;
                width: 100%;
            }

            #modal-detalle-busqueda-global .expediente-paso {
                position: relative;
                flex: 1;
                min-width: 0;
                text-align: center;
            }

            #modal-detalle-busqueda-global .expediente-paso:not(:last-child)::after {
                content: "";
                position: absolute;
                top: 16px;
                left: calc(50% + 20px);
                width: calc(100% - 40px);
                height: 3px;
                background: #d5deea;
                border-radius: 5px;
            }

            #modal-detalle-busqueda-global .expediente-paso.completado:not(:last-child)::after {
                background: #198754;
            }

            #modal-detalle-busqueda-global .expediente-paso-circulo {
                position: relative;
                z-index: 1;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 34px;
                height: 34px;
                margin: 0 auto 7px;
                border: 2px solid #cbd5e1;
                border-radius: 50%;
                background: #fff;
                color: #64748b;
                font-weight: 700;
                font-size: 0.85rem;
            }

            #modal-detalle-busqueda-global .expediente-paso.completado .expediente-paso-circulo {
                border-color: #198754;
                background: #198754;
                color: #fff;
            }

            #modal-detalle-busqueda-global .expediente-paso.actual .expediente-paso-circulo {
                width: 38px;
                height: 38px;
                margin-top: -2px;
                border: 3px solid #0d6efd;
                background: #e7f1ff;
                color: #0d6efd;
                box-shadow: 0 0 0 4px rgba(13, 110, 253, 0.10);
            }

            #modal-detalle-busqueda-global .expediente-paso-nombre {
                display: block;
                color: #64748b;
                font-size: 0.78rem;
                font-weight: 500;
            }

            #modal-detalle-busqueda-global .expediente-paso.completado .expediente-paso-nombre {
                color: #198754;
                font-weight: 600;
            }

            #modal-detalle-busqueda-global .expediente-paso.actual .expediente-paso-nombre {
                color: #0d6efd;
                font-weight: 700;
            }

            @media (max-width: 400px) {
                #modal-detalle-busqueda-global .expediente-resumen {
                    padding: 12px 10px;
                }

                #modal-detalle-busqueda-global .expediente-resumen-encabezado {
                    margin-bottom: 14px;
                }

                #modal-detalle-busqueda-global .expediente-paso-nombre {
                    font-size: 0.68rem;
                }
            }

            @media (max-width: 767.98px) {
                #modal-detalle-busqueda-global .modal-dialog {
                    width: calc(100% - 16px);
                    max-width: none;
                    height: calc(100dvh - 16px);
                    max-height: none;
                    margin: 8px auto;
                }

                #modal-detalle-busqueda-global .modal-header {
                    padding: 12px;
                }

                #modal-detalle-busqueda-global .modal-title {
                    font-size: 1rem;
                }

                #modal-detalle-busqueda-global .modal-body {
                    padding: 12px;
                }

                #modal-detalle-busqueda-global .modal-footer {
                    padding: 10px 12px;
                }

                #modal-detalle-busqueda-global .modal-footer button {
                    width: 100%;
                }
            }

            @media (max-width: 400px) {
                #modal-detalle-busqueda-global .modal-dialog {
                    width: calc(100% - 8px);
                    height: calc(100dvh - 8px);
                    margin: 4px auto;
                }
            }
        `;

        modalDetalle.appendChild(estilos);
        document.body.appendChild(modalDetalle);

        modalDetalleInstancia = window.bootstrap.Modal.getOrCreateInstance(
            modalDetalle
        );

        modalDetalle.querySelector(
            '#btn-descargar-expediente'
        ).addEventListener('click', descargarExpedienteActual);

        return modalDetalle;
    }


    function establecerTituloModal(titulo, subtitulo = '') {
        const tituloElemento = modalDetalle.querySelector(
            '#titulo-detalle-busqueda-global'
        );

        const subtituloElemento = modalDetalle.querySelector(
            '#subtitulo-detalle-busqueda-global'
        );

        tituloElemento.textContent = titulo;
        subtituloElemento.textContent = subtitulo;
    }

    function obtenerUrlDetalle(registro) {
        const urlBase = form.dataset.url;

        if (!urlBase) {
            throw new Error('Falta configurar la URL del buscador.');
        }

        const url = new URL(
            `${urlBase.replace(/\/+$/, '')}/detalle`,
            window.location.href
        );

        const ids = registro.ids || {};

        ['cotizacion', 'adjudicado', 'servicio'].forEach((modulo) => {
            const id = Number(ids[modulo]);

            if (Number.isInteger(id) && id > 0) {
                url.searchParams.set(`${modulo}_id`, String(id));
            }
        });

        if (!url.searchParams.has('cotizacion_id') &&
            !url.searchParams.has('adjudicado_id') &&
            !url.searchParams.has('servicio_id')) {
            throw new Error(
                'El resultado no contiene los identificadores necesarios para consultar su expediente.'
            );
        }

        return url.toString();
    }

    function obtenerUrlDescarga(registro) {

        const urlBase = form.dataset.url;

        if (!urlBase) {
            throw new Error('Falta configurar la URL del buscador.');
        }

        const url = new URL(
            `${urlBase.replace(/\/+$/, '')}/descargar`,
            window.location.href
        );

        const ids = registro.ids || {};

        ['cotizacion', 'adjudicado', 'servicio'].forEach((modulo) => {

            const id = Number(ids[modulo]);

            if (Number.isInteger(id) && id > 0) {
                url.searchParams.set(`${modulo}_id`, String(id));
            }

        });

        if (
            !url.searchParams.has('cotizacion_id') &&
            !url.searchParams.has('adjudicado_id') &&
            !url.searchParams.has('servicio_id')
        ) {
            throw new Error(
                'El expediente no contiene identificadores válidos para descargar sus documentos.'
            );
        }

        return url.toString();
    }

    async function descargarExpedienteActual() {

        const registro = registroExpedienteActual;

        if (!registro) {
            return;
        }

        const boton = modalDetalle.querySelector(
            '#btn-descargar-expediente'
        );

        const textoOriginal = boton.innerHTML;

        try {

            boton.disabled = true;

            boton.innerHTML = `
                <span class="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"></span>
                Preparando ZIP...
            `;

            const url = obtenerUrlDescarga(registro);

            const respuesta = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/zip'
                },
                credentials: 'same-origin'
            });

            if (respuesta.status === 401) {
                throw new Error(
                    'Tu sesión ha expirado. Inicia sesión nuevamente.'
                );
            }

            const tipoContenido = respuesta.headers.get('Content-Type') || '';

            if (!respuesta.ok || !tipoContenido.includes('application/zip')) {

                const mensaje = await respuesta.text();

                throw new Error(
                    mensaje.trim() ||
                    `No fue posible descargar los documentos (HTTP ${respuesta.status}).`
                );
            }

            const archivo = await respuesta.blob();

            const urlTemporal = URL.createObjectURL(archivo);

            const enlace = document.createElement('a');

            const folio = String(registro.folio || 'sin_folio')
                .replace(/[^\w.-]/g, '_');

            enlace.href = urlTemporal;
            enlace.download = `Expediente_${folio}.zip`;

            document.body.appendChild(enlace);
            enlace.click();
            enlace.remove();

            setTimeout(() => {
                URL.revokeObjectURL(urlTemporal);
            }, 1000);

        } catch (error) {

            console.error(
                'Error al descargar los documentos del expediente:',
                error
            );

            mostrarAvisoDescarga(error.message);

        } finally {

            if (registroExpedienteActual === registro) {
                boton.disabled = false;
                boton.innerHTML = textoOriginal;
            }

        }
    }

    function mostrarAvisoDescarga(mensaje) {

        const modal = obtenerModalDetalle();

        // Eliminar avisos anteriores
        modal.querySelectorAll('.alerta-descarga-expediente')
            .forEach(alerta => alerta.remove());

        const alerta = document.createElement('div');

        alerta.className =
            'alert alert-warning alerta-descarga-expediente mt-3';

        alerta.setAttribute('role', 'alert');
        alerta.setAttribute('tabindex', '-1');

        alerta.innerHTML = `
            <div class="d-flex align-items-center">
                <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                <div>
                    <strong>Descarga no disponible</strong>
                    <div>${mensaje}</div>
                </div>
            </div>
        `;

        const cuerpo = modal.querySelector('.modal-body');

        cuerpo.appendChild(alerta);

        // Esperar a que el navegador actualice el contenido
        requestAnimationFrame(() => {

            alerta.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });

            alerta.focus({ preventScroll: true });

            alerta.classList.add('resaltar-aviso');

            setTimeout(() => {
                alerta.classList.remove('resaltar-aviso');
            }, 1800);
        });
    }

    async function abrirDetalle(registro) {
        let modal;

        try {
            modal = obtenerModalDetalle();
        } catch (error) {
            console.error(error);
            mostrarMensaje(error.message, 'danger');
            return;
        }

        registroExpedienteActual = registro;

        const botonDescarga = modal.querySelector(
            '#btn-descargar-expediente'
        );

        botonDescarga.disabled = true;

        establecerTituloModal(
            `Expediente: ${registro.folio || 'Sin folio'}`,
            `Requisición: ${registro.req || 'Sin requisición'} · Año: ${registro.anio || 'Sin año'}`
        );

        const contenido = modal.querySelector(
            '#contenido-detalle-busqueda-global'
        );

        contenido.replaceChildren();

        const cargando = crearElemento(
            'div',
            'text-center text-muted py-5'
        );

        cargando.append(
            crearElemento('div', 'spinner-border text-primary mb-3'),
            crearElemento(
                'div',
                '',
                'Consultando información del expediente...'
            )
        );

        contenido.appendChild(cargando);
        modalDetalleInstancia.show();

        try {
            const url = obtenerUrlDetalle(registro);

            const respuesta = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                },
                credentials: 'same-origin'
            });

            if (respuesta.status === 401) {
                throw new Error(
                    'Tu sesión ha expirado. Inicia sesión nuevamente.'
                );
            }

            const datos = await respuesta.json();

            if (!respuesta.ok || !datos.ok) {
                throw new Error(
                    datos.mensaje ||
                    `No fue posible consultar el expediente (HTTP ${respuesta.status}).`
                );
            }

            renderizarDetalle(datos.detalle || {});

            if (registroExpedienteActual === registro) {
                botonDescarga.disabled = false;
            }
        } catch (error) {
            console.error('Error al consultar el expediente:', error);

            contenido.replaceChildren(
                crearElemento(
                    'div',
                    'alert alert-danger mb-0',
                    error.message || 'Ocurrió un error al cargar el expediente.'
                )
            );
        }
    }

    // =========================================
    // FORMATO DE DATOS
    // =========================================

    const ETIQUETAS = {
        folio: 'Folio',
        req: 'Requisición',
        anio: 'Año',
        fecha: 'Fecha',
        fecha_elaboracion: 'Fecha de elaboración',
        proveedor: 'Proveedor',
        elaboro: 'Elaboró',
        partida: 'Partida',
        estatus: 'Estado de cotización',
        cotizacion_estatus: 'Estado de cotización',
        pago: 'Estado de pago',
        total: 'Importe total',
        dia_pago: 'Fecha de pago',
        fecha_inicio_entrega: 'Inicio de entrega',
        fecha_fin_entrega: 'Fin de entrega',
        fecha_contratacion: 'Fecha de contratación',
        inicio: 'Inicio del servicio',
        finalizacion: 'Finalización del servicio',
        tiempo_cantidad: 'Duración',
        tiempo_unidad: 'Unidad de duración',
        dependencia: 'Dependencia',
        analista: 'Analista',
        tipo_servicio: 'Tipo de servicio',
        nombre: 'Nombre',
        telefono: 'Teléfono',
        correo: 'Correo',
        tipo: 'Tipo de documento',
        nombre_original: 'Archivo',
        extension: 'Extensión',
        mime: 'Formato',
        tamano: 'Tamaño',
        fecha_creacion: 'Fecha de registro'
    };

    const CAMPOS_OMITIDOS = new Set([
        'id',
        'documentos',
        'ids',
        'urls',
        'modulos',
        'estados',
        'servicios',
        'cotizacion',
        'adjudicado',
        'etapa_actual',
        'total_documentos',
        'registro_id',
        'cotizacion_id',
        'adjudicado_id',
        'servicio_id',
        'analista_id',
        'dependencia_id',
        'tipo_servicio_id',
        'creado_por',
        'actualizado_por',
        'fecha_actualizacion',
        'eliminado',
        'subido_por',
        'ruta',
        'nombre_archivo'
    ]);

    function formatearEtiqueta(campo) {
        if (ETIQUETAS[campo]) {
            return ETIQUETAS[campo];
        }

        return campo
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (letra) => letra.toUpperCase());
    }

    function formatearValor(campo, valor) {
        if (valor === null || valor === undefined || valor === '') {
            return 'No especificado';
        }

        if (typeof valor === 'object') {
            if (valor.nombre) return String(valor.nombre);
            if (valor.descripcion) return String(valor.descripcion);
            return '';
        }

        if (
            campo === 'total' ||
            campo === 'monto' ||
            campo === 'importe'
        ) {
            const numero = Number(valor);

            if (Number.isFinite(numero)) {
                return numero.toLocaleString('es-MX', {
                    style: 'currency',
                    currency: 'MXN'
                });
            }
        }

        if (campo === 'tamano') {
            return formatearTamano(valor);
        }

        return String(valor);
    }

    function formatearTamano(bytes) {
        const numero = Number(bytes);

        if (!Number.isFinite(numero) || numero < 0) {
            return 'Tamaño desconocido';
        }

        if (numero < 1024) {
            return `${numero} B`;
        }

        if (numero < 1024 * 1024) {
            return `${(numero / 1024).toFixed(1)} KB`;
        }

        return `${(numero / (1024 * 1024)).toFixed(2)} MB`;
    }

    function crearSeccion(titulo, subtitulo = '') {
        const seccion = crearElemento('section', 'mb-4');

        const encabezado = crearElemento(
            'div',
            'border-bottom pb-2 mb-3'
        );

        encabezado.appendChild(
            crearElemento('h6', 'fw-bold mb-0', titulo)
        );

        if (subtitulo) {
            encabezado.appendChild(
                crearElemento('div', 'small text-muted mt-1', subtitulo)
            );
        }

        seccion.appendChild(encabezado);

        return seccion;
    }

    function crearTablaDatos(registro) {
        const tabla = crearElemento(
            'div',
            'row g-3'
        );

        let cantidad = 0;

        Object.entries(registro).forEach(([campo, valor]) => {
            if (
                CAMPOS_OMITIDOS.has(campo) ||
                campo.endsWith('_id') ||
                valor === null ||
                valor === undefined ||
                typeof valor === 'function'
            ) {
                return;
            }

            if (Array.isArray(valor)) {
                return;
            }

            if (typeof valor === 'object') {
                if (!valor.nombre && !valor.descripcion) {
                    return;
                }
            }

            const valorTexto = formatearValor(campo, valor);

            if (!valorTexto) {
                return;
            }

            const columna = crearElemento(
                'div',
                'col-12 col-md-6 col-lg-4'
            );

            columna.append(
                crearElemento(
                    'div',
                    'small text-muted',
                    formatearEtiqueta(campo)
                ),
                crearElemento(
                    'div',
                    'fw-semibold text-break',
                    valorTexto
                )
            );

            tabla.appendChild(columna);
            cantidad++;
        });

        if (!cantidad) {
            tabla.appendChild(
                crearElemento(
                    'div',
                    'col-12 text-muted',
                    'No hay datos adicionales disponibles.'
                )
            );
        }

        return tabla;
    }

    function obtenerDocumentos(registro) {
        if (!registro || typeof registro !== 'object') {
            return [];
        }

        return Array.isArray(registro.documentos)
            ? registro.documentos
            : [];
    }

    function obtenerUrlDocumento(documento) {
        const urlBase = form.dataset.url;

        if (!urlBase || !documento.modulo || !documento.id) {
            return null;
        }

        const baseSistema = urlBase.replace(
            /busqueda-global\/?$/,
            ''
        );

        const modulosPermitidos = {
            cotizaciones: 'cotizaciones',
            adjudicados: 'adjudicados',
            servicios: 'servicios'
        };

        const modulo = modulosPermitidos[documento.modulo];

        if (!modulo) {
            return null;
        }

        const url = new URL(
            `${baseSistema}${modulo}/documentos/ver`,
            window.location.href
        );

        url.searchParams.set('id', String(documento.id));

        return url.toString();
    }

    function crearListaDocumentos(documentos) {
        const lista = crearElemento('div', 'list-group');

        if (!documentos.length) {
            lista.appendChild(
                crearElemento(
                    'div',
                    'alert alert-light border mb-0',
                    'No hay documentos adjuntos en este registro.'
                )
            );

            return lista;
        }

        documentos.forEach((documento) => {
            const fila = crearElemento(
                'div',
                'list-group-item d-flex flex-wrap align-items-center justify-content-between gap-3'
            );

            const informacion = crearElemento('div', 'flex-grow-1');

            informacion.append(
                crearElemento(
                    'div',
                    'fw-semibold text-break',
                    documento.nombre_original || 'Documento sin nombre'
                ),
                crearElemento(
                    'div',
                    'small text-muted',
                    [
                        documento.tipo || 'Sin tipo',
                        documento.extension
                            ? String(documento.extension).toUpperCase()
                            : '',
                        documento.tamano !== undefined
                            ? formatearTamano(documento.tamano)
                            : '',
                        documento.fecha_creacion || ''
                    ].filter(Boolean).join(' · ')
                )
            );

            fila.appendChild(informacion);

            const urlDocumento = obtenerUrlDocumento(documento);

            if (urlDocumento) {
                const enlace = crearElemento(
                    'a',
                    'btn btn-outline-primary btn-sm',
                    'Abrir documento'
                );

                enlace.href = urlDocumento;
                enlace.target = '_blank';
                enlace.rel = 'noopener noreferrer';

                fila.appendChild(enlace);
            } else {
                fila.appendChild(
                    crearElemento(
                        'span',
                        'small text-muted',
                        'Acceso no disponible'
                    )
                );
            }

            lista.appendChild(fila);
        });

        return lista;
    }

    function agregarRegistro(contenido, titulo, registro) {
        if (!registro || typeof registro !== 'object') {
            return;
        }

        const seccion = crearSeccion(titulo);

        seccion.appendChild(crearTablaDatos(registro));

        const documentos = obtenerDocumentos(registro);
        const seccionDocumentos = crearElemento('div', 'mt-3');

        seccionDocumentos.append(
            crearElemento(
                'div',
                'fw-semibold mb-2',
                `Documentos adjuntos (${documentos.length})`
            ),
            crearListaDocumentos(documentos)
        );

        seccion.appendChild(seccionDocumentos);
        contenido.appendChild(seccion);
    }

    function renderizarDetalle(detalle) {
        const contenido = modalDetalle.querySelector(
            '#contenido-detalle-busqueda-global'
        );

        contenido.replaceChildren();

        const cotizacion = detalle.cotizacion || null;
        const adjudicado = detalle.adjudicado || null;
        const servicios = Array.isArray(detalle.servicios)
            ? detalle.servicios
            : [];

        const etapas = [];

        if (cotizacion) etapas.push('Cotización');
        if (adjudicado) etapas.push('Adjudicación');
        if (servicios.length) etapas.push('Servicio');

        const etapaActual = detalle.etapa_actual || (
            servicios.length
                ? 'Servicio'
                : adjudicado
                    ? 'Adjudicación'
                    : cotizacion
                        ? 'Cotización'
                        : 'Sin información'
        );

        // =========================================
        // RESUMEN VISUAL DEL EXPEDIENTE
        // =========================================

        const resumen = crearElemento(
            'div',
            'expediente-resumen'
        );

        // Encabezado del resumen
        const encabezadoResumen = crearElemento(
            'div',
            'expediente-resumen-encabezado'
        );

        const textoResumen = crearElemento('div');

        textoResumen.append(
            crearElemento(
                'div',
                'expediente-resumen-titulo',
                'Resumen del expediente'
            ),
            crearElemento(
                'div',
                'expediente-resumen-subtitulo',
                etapas.length
                    ? `Información disponible en: ${etapas.join(' → ')}`
                    : 'No se encontraron registros relacionados.'
            )
        );

        const etiquetaEtapa = crearElemento(
            'span',
            'expediente-etapa-actual',
            `Etapa actual: ${etapaActual}`
        );

        encabezadoResumen.append(
            textoResumen,
            etiquetaEtapa
        );

        // Etapas del proceso
        const progreso = crearElemento(
            'div',
            'expediente-progreso'
        );

        const etapasProceso = [
            {
                nombre: 'Cotización',
                disponible: Boolean(cotizacion)
            },
            {
                nombre: 'Adjudicación',
                disponible: Boolean(adjudicado)
            },
            {
                nombre: 'Servicio',
                disponible: servicios.length > 0
            }
        ];

        const indiceActual = etapasProceso.findIndex(
            (etapa) => etapa.nombre === etapaActual
        );

        etapasProceso.forEach((etapa, indice) => {
            const paso = crearElemento(
                'div',
                'expediente-paso'
            );

            if (indice === indiceActual) {
                paso.classList.add('actual');
            } else if (
                indice < indiceActual &&
                etapa.disponible
            ) {
                paso.classList.add('completado');
            }

            const circulo = crearElemento(
                'div',
                'expediente-paso-circulo',
                indice < indiceActual && etapa.disponible
                    ? '✓'
                    : String(indice + 1)
            );

            const nombre = crearElemento(
                'span',
                'expediente-paso-nombre',
                etapa.nombre
            );

            paso.append(circulo, nombre);

            progreso.appendChild(paso);
        });

        resumen.append(
            encabezadoResumen,
            progreso
        );

        contenido.appendChild(resumen);

        if (cotizacion) {
            agregarRegistro(
                contenido,
                '1. Cotización',
                cotizacion
            );
        }

        if (adjudicado) {
            agregarRegistro(
                contenido,
                '2. Adjudicación',
                adjudicado
            );
        }

        servicios.forEach((servicio, indice) => {
            agregarRegistro(
                contenido,
                `3. Servicio${servicios.length > 1 ? ` ${indice + 1}` : ''}`,
                servicio
            );
        });

        if (cotizacion && !adjudicado && !servicios.length) {
            contenido.appendChild(
                crearElemento(
                    'div',
                    'alert alert-warning mb-0',
                    'Este expediente únicamente cuenta con una cotización. Todavía no tiene una adjudicación ni un servicio relacionado.'
                )
            );
        } else if (!cotizacion && adjudicado && !servicios.length) {
            contenido.appendChild(
                crearElemento(
                    'div',
                    'alert alert-info mb-0',
                    'Este expediente tiene una adjudicación, pero no se encontraron servicios relacionados.'
                )
            );
        } else if (!cotizacion && !adjudicado && !servicios.length) {
            contenido.appendChild(
                crearElemento(
                    'div',
                    'alert alert-warning mb-0',
                    'No se encontraron datos para mostrar.'
                )
            );
        }

        const totalDocumentos = Number(detalle.total_documentos);

        if (Number.isFinite(totalDocumentos)) {
            contenido.appendChild(
                crearElemento(
                    'div',
                    'text-muted small text-end mt-3',
                    `Total de documentos registrados: ${totalDocumentos}`
                )
            );
        }
    }

    // =========================================
    // CONSULTAR RESULTADOS
    // =========================================

    async function buscar(termino) {
        termino = termino.trim();

        const idBusqueda = ++ultimaBusqueda;

        if (controladorPeticion) {
            controladorPeticion.abort();
            controladorPeticion = null;
        }

        if (termino.length < 1) {
            registrosActuales = [];
            resultados.replaceChildren();
            resultados.hidden = true;
            return;
        }

        const urlBase = form.dataset.url;

        if (!urlBase) {
            mostrarMensaje(
                'Falta configurar la URL del buscador.',
                'danger'
            );
            return;
        }

        controladorPeticion = new AbortController();

        mostrarMensaje('Buscando coincidencias...', 'secondary');

        try {
            const separador = urlBase.includes('?') ? '&' : '?';

            const respuesta = await fetch(
                `${urlBase}${separador}q=${encodeURIComponent(termino)}`,
                {
                    method: 'GET',
                    headers: {
                        'Accept': 'application/json'
                    },
                    credentials: 'same-origin',
                    signal: controladorPeticion.signal
                }
            );

            if (idBusqueda !== ultimaBusqueda) {
                return;
            }

            if (respuesta.status === 401) {
                mostrarMensaje(
                    'Tu sesión ha expirado. Inicia sesión nuevamente.',
                    'danger'
                );
                return;
            }

            if (!respuesta.ok) {
                throw new Error(`Error HTTP ${respuesta.status}`);
            }

            const datos = await respuesta.json();

            if (idBusqueda !== ultimaBusqueda) {
                return;
            }

            if (!datos.ok) {
                mostrarMensaje(
                    datos.mensaje || 'No fue posible realizar la búsqueda.',
                    'danger'
                );
                return;
            }

            mostrarResultados(
                Array.isArray(datos.resultados) ? datos.resultados : []
            );
        } catch (error) {
            if (error.name === 'AbortError') {
                return;
            }

            console.error('Error en la búsqueda global:', error);

            if (idBusqueda === ultimaBusqueda) {
                mostrarMensaje(
                    'Ocurrió un error al buscar. Intenta nuevamente.',
                    'danger'
                );
            }
        }
    }

    // =========================================
    // BUSCAR MIENTRAS SE ESCRIBE
    // =========================================

    input.addEventListener('input', () => {
        clearTimeout(temporizador);

        const termino = input.value.trim();

        if (termino.length < 1) {
            ultimaBusqueda++;

            if (controladorPeticion) {
                controladorPeticion.abort();
                controladorPeticion = null;
            }

            registrosActuales = [];
            resultados.replaceChildren();
            resultados.hidden = true;
            return;
        }

        temporizador = setTimeout(() => {
            buscar(termino);
        }, 300);
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        clearTimeout(temporizador);
        buscar(input.value);
    });

})();
