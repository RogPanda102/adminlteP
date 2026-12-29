
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const config = window.ADMIN_DOCUMENTOS_CONFIG || {};
    const BASE_URL = (config.baseUrl || '').replace(/\/+$/, '');
    const clasificaciones = config.clasificaciones || [];

    const ENDPOINT_DOCUMENTOS = `${BASE_URL}/cotizaciones/documentos`;
    const ENDPOINT_VER = `${BASE_URL}/cotizaciones/documentos/ver`;
    const ENDPOINT_ELIMINAR = `${BASE_URL}/documentos/eliminar`; 
    const ENDPOINT_DESTINOS = `${BASE_URL}/documentos/destinos`;

    const gridView = document.getElementById('grid-view');
    const listView = document.getElementById('list-view');
    const buscador = document.getElementById('buscador-documentos');
    const breadcrumb = document.getElementById('breadcrumb-documentos');
    const contador = document.getElementById('contador-documentos');
    const sinResultados = document.getElementById('sin-resultados-documentos');

    // =====================================================
    // CARGA DE DOCUMENTOS
    // =====================================================

    const btnAbrirCarga = document.getElementById(
        'btn-abrir-carga-documentos'
    );

    const modalCargaElemento = document.getElementById(
        'modal-carga-documentos'
    );

    const selectorDestino = document.getElementById(
        'destino-documento'
    );

    const textoClasificacion = document.getElementById(
        'clasificacion-documento-actual'
    );

    const panelCargaDocumento = document.getElementById(
        'panel-carga-documento'
    );

    const btnCancelarDocumento = document.getElementById(
        'btn-cancelar-documento'
    );

    const modalCarga = modalCargaElemento && window.bootstrap
        ? bootstrap.Modal.getOrCreateInstance(modalCargaElemento)
        : null;

    const btnInicio = document.getElementById('btn-inicio-documentos');
    const navTodos = document.getElementById('nav-todos-registros');
    const btnGrid = document.getElementById('view-grid');
    const btnList = document.getElementById('view-list');
    const btnDescargar = document.getElementById('btn-descargar-expediente');

    // =====================================================
    // FILTRO POR TIPO DE ARCHIVO
    // =====================================================

    const contenedorFiltroTipoArchivo = document.getElementById(
        'contenedor-filtro-tipo-archivo'
    );

    const filtroTipoArchivo = document.getElementById(
        'filtro-tipo-archivo'
    );

    const contadorFiltroTipoArchivo = document.getElementById(
        'contador-filtro-tipo-archivo'
    );

    if (!gridView || !listView) {
        console.error('No se encontraron los contenedores del gestor de documentos.');
        return;
    }

    // =====================================================
    // ESTADO DEL GESTOR
    // =====================================================

    let nivelActual = 'registros';
    let folioActual = '';
    let reqActual = '';
    let documentosActuales = [];
    let destinosActuales = [];
    let clasificacionActual = null;
    let vistaActual = 'grid';
    let cargando = false;
    let tipoArchivoActual = 'todos';

    // Conservamos las carpetas iniciales generadas por PHP.
    const contenidoInicialGrid = gridView.innerHTML;
    const contenidoInicialList = listView.innerHTML;

    // =====================================================
    // UTILIDADES
    // =====================================================

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    function mostrarVista() {
        gridView.classList.toggle('d-none', vistaActual !== 'grid');
        listView.classList.toggle('d-none', vistaActual !== 'list');

        btnGrid?.classList.toggle('active', vistaActual === 'grid');
        btnList?.classList.toggle('active', vistaActual === 'list');
    }

    function actualizarContador(cantidad) {
        if (contador) {
            contador.textContent = cantidad;
        }
    }

    function actualizarSinResultados(cantidad) {
        if (sinResultados) {
            sinResultados.classList.toggle('d-none', cantidad > 0);
        }
    }

    // =====================================================
    // BOTÓN DESCARGAR EXPEDIENTE
    // =====================================================

    function actualizarBotonDescarga() {
        if (!btnDescargar) return;

        btnDescargar.classList.toggle(
            'd-none',
            nivelActual === 'registros'
        );
    }

    function obtenerIconoClasificacion(slug) {
        const iconos = {
            solicitud: 'bi-file-earmark-text',
            cotizacion: 'bi-file-earmark-spreadsheet',
            entrega: 'bi-box-seam',
            factura: 'bi-receipt',
            evidencia: 'bi-images',
            otro: 'bi-folder'
        };

        return iconos[slug] || 'bi-folder';
    }

    function formatearTamano(bytes) {
        const valor = Number(bytes || 0);

        if (valor < 1024) return `${valor} B`;
        if (valor < 1048576) return `${(valor / 1024).toFixed(1)} KB`;

        return `${(valor / 1048576).toFixed(2)} MB`;
    }

    function obtenerNombreClasificacion(id) {
        const clasificacion = clasificaciones.find(
            item => Number(item.id) === Number(id)
        );

        return clasificacion?.nombre || 'Sin clasificación';
    }

    // =====================================================
    // FILTRO POR TIPO DE ARCHIVO
    // =====================================================

    function obtenerTipoArchivo(documento) {

        const extension = String(
            documento.extension || ''
        )
            .toLowerCase()
            .replace(/^\./, '')
            .trim();

        if (extension === 'pdf') {
            return 'pdf';
        }

        const extensionesOffice = [
            'doc',
            'docx',
            'xls',
            'xlsx',
            'ppt',
            'pptx'
        ];

        if (extensionesOffice.includes(extension)) {
            return 'office';
        }

        return 'otros';
    }


    function obtenerDocumentosFiltrados(documentos) {

        if (tipoArchivoActual === 'todos') {
            return documentos;
        }

        return documentos.filter(documento =>
            obtenerTipoArchivo(documento) === tipoArchivoActual
        );

    }


    function actualizarVisibilidadFiltro() {

        if (!contenedorFiltroTipoArchivo) return;

        contenedorFiltroTipoArchivo.classList.toggle(
            'd-none',
            nivelActual === 'registros'
        );

    }


    function actualizarContadorFiltro(cantidad) {

        if (!contadorFiltroTipoArchivo) return;

        contadorFiltroTipoArchivo.textContent =
            `${cantidad} archivo(s) encontrado(s)`;

    }
    // =====================================================
    // RENDERIZADO DE CARPETAS
    // =====================================================

    function generarCarpetaHTML(clasificacion, cantidad) {
        const nombre = escaparHTML(clasificacion.nombre);
        const slug = escaparHTML(clasificacion.slug);
        const icono = obtenerIconoClasificacion(clasificacion.slug);

        return `
            <div class="col-12 col-sm-6 col-md-4 col-xl-3">
                <div class="card h-100 shadow-sm carpeta-clasificacion"
                     role="button"
                     data-clasificacion-id="${clasificacion.id}">
                    <div class="card-body d-flex align-items-center gap-3">
                        <i class="bi ${icono} fs-1 text-warning"></i>
                        <div class="flex-grow-1 min-width-0">
                            <h6 class="mb-1">${nombre}</h6>
                            <small class="text-muted">
                                ${cantidad} documento(s)
                            </small>
                        </div>
                        <i class="bi bi-chevron-right text-muted"></i>
                    </div>
                </div>
            </div>
        `;
    }

    function generarCarpetaListaHTML(clasificacion, cantidad) {
        const nombre = escaparHTML(clasificacion.nombre);
        const icono = obtenerIconoClasificacion(clasificacion.slug);

        return `
            <div class="list-group-item d-flex align-items-center gap-3 carpeta-clasificacion"
                 role="button"
                 data-clasificacion-id="${clasificacion.id}">
                <i class="bi ${icono} fs-3 text-warning"></i>
                <div class="flex-grow-1">
                    <strong>${nombre}</strong>
                    <div class="small text-muted">
                        ${cantidad} documento(s)
                    </div>
                </div>
                <i class="bi bi-chevron-right text-muted"></i>
            </div>
        `;
    }

    function renderizarClasificaciones() {

        const documentosFiltrados = obtenerDocumentosFiltrados(
            documentosActuales
        );

        const htmlGrid = clasificaciones
            .map(clasificacion => {

                const documentos = documentosFiltrados.filter(
                    documento =>
                        Number(documento.clasificacion_id) ===
                        Number(clasificacion.id)
                );

                // Si hay filtro, ocultar carpetas sin coincidencias.
                if (
                    tipoArchivoActual !== 'todos' &&
                    documentos.length === 0
                ) {
                    return '';
                }

                return generarCarpetaHTML(
                    clasificacion,
                    documentos.length
                );

            })
            .join('');

        const htmlList = clasificaciones
            .map(clasificacion => {

                const documentos = documentosFiltrados.filter(
                    documento =>
                        Number(documento.clasificacion_id) ===
                        Number(clasificacion.id)
                );

                if (
                    tipoArchivoActual !== 'todos' &&
                    documentos.length === 0
                ) {
                    return '';
                }

                return generarCarpetaListaHTML(
                    clasificacion,
                    documentos.length
                );

            })
            .join('');

        gridView.innerHTML = htmlGrid;

        listView.innerHTML = `
            <div class="list-group shadow-sm">
                ${htmlList}
            </div>
        `;

        const totalCarpetas = clasificaciones.filter(clasificacion => {

            return tipoArchivoActual === 'todos' ||
                documentosFiltrados.some(
                    documento =>
                        Number(documento.clasificacion_id) ===
                        Number(clasificacion.id)
                );

        }).length;

        actualizarContador(totalCarpetas);
        actualizarSinResultados(totalCarpetas);
        actualizarContadorFiltro(documentosFiltrados.length);

        mostrarVista();
    }

    // =====================================================
    // RENDERIZADO DE DOCUMENTOS
    // =====================================================

    function generarDocumentoHTML(documento) {
        const nombre = escaparHTML(documento.nombre_original);
        const extension = escaparHTML(
            documento.extension || 'archivo'
        ).toUpperCase();

        const fecha = documento.fecha_creacion
            ? new Date(documento.fecha_creacion.replace(' ', 'T')).toLocaleDateString('es-MX')
            : '';

        const tamano = formatearTamano(documento.tamano);

        return `
            <div class="col">
                <div class="card h-100 shadow-sm">
                    <div class="card-body">
                        <div class="d-flex align-items-center gap-2 mb-3">
                            <i class="bi bi-file-earmark fs-2 text-primary"></i>
                            <span class="badge bg-secondary">${extension}</span>
                        </div>

                        <h6 class="mb-3 text-start"
                            style="white-space: normal; overflow-wrap: anywhere; word-break: normal; line-height: 1.4;">
                            ${nombre}
                        </h6>

                        <small class="text-muted d-block">${tamano}</small>
                        <small class="text-muted d-block">${fecha}</small>
                    </div>
                    <div class="card-footer bg-transparent d-flex gap-2">

                        <a href="${ENDPOINT_VER}?id=${encodeURIComponent(documento.id)}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="btn btn-sm btn-outline-primary flex-grow-1">

                            <i class="bi bi-eye me-1"></i>
                            Abrir

                        </a>

                        <button
                            type="button"
                            class="btn btn-sm btn-outline-danger btn-eliminar-documento"
                            data-id="${Number(documento.id)}"
                            title="Eliminar permanentemente">

                            <i class="bi bi-trash"></i>

                        </button>

                    </div>
                </div>
            </div>
        `;
    }

    function generarDocumentoListaHTML(documento) {
        const nombre = escaparHTML(documento.nombre_original);
        const extension = escaparHTML(
            documento.extension || 'archivo'
        ).toUpperCase();

        return `
            <div class="list-group-item d-flex align-items-center gap-3">
                <i class="bi bi-file-earmark fs-3 text-primary"></i>

                <div class="flex-grow-1 min-width-0">
                    <strong class="text-break">${nombre}</strong>
                    <div class="small text-muted">
                        ${extension} · ${formatearTamano(documento.tamano)}
                    </div>
                </div>

                <div class="d-flex gap-2">

                    <a href="${ENDPOINT_VER}?id=${encodeURIComponent(documento.id)}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-sm btn-outline-primary">

                        <i class="bi bi-eye"></i>
                        Abrir

                    </a>

                    <button
                        type="button"
                        class="btn btn-sm btn-outline-danger btn-eliminar-documento"
                        data-id="${Number(documento.id)}"
                        title="Eliminar permanentemente">

                        <i class="bi bi-trash"></i>

                    </button>

                </div>
            </div>
        `;
    }

    function renderizarDocumentos(documentos) {

        const documentosFiltrados = obtenerDocumentosFiltrados(documentos);

        const htmlGrid = documentosFiltrados
            .map(generarDocumentoHTML)
            .join('');

        const htmlList = documentosFiltrados
            .map(generarDocumentoListaHTML)
            .join('');

        gridView.innerHTML = `
            <div class="row g-3">
                ${htmlGrid}
            </div>
        `;

        listView.innerHTML = `
            <div class="list-group shadow-sm">
                ${htmlList}
            </div>
        `;

        actualizarContador(documentosFiltrados.length);
        actualizarSinResultados(documentosFiltrados.length);
        actualizarContadorFiltro(documentosFiltrados.length);

        mostrarVista();
    }

    // =====================================================
    // CONSULTAR DESTINOS POR FOLIO + REQ
    // =====================================================

    async function obtenerDestinos(folio, req) {
        const parametros = new URLSearchParams({
            folio: folio,
            req: req
        });

        const respuesta = await fetch(
            `${ENDPOINT_DESTINOS}?${parametros.toString()}`,
            {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }
        );

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const resultado = await respuesta.json();

        if (!resultado.success) {
            throw new Error(
                resultado.message || 'No fue posible consultar los destinos.'
            );
        }

        return resultado.data || [];
    }

    // =====================================================
    // GESTIÓN DEL MODAL DE CARGA
    // =====================================================

    function actualizarBotonCarga() {
        if (!btnAbrirCarga) return;

        const habilitado =
            nivelActual === 'documentos' &&
            clasificacionActual !== null;

        btnAbrirCarga.disabled = !habilitado;
    }

    function cargarOpcionesDestino() {
        if (!selectorDestino) return;

        selectorDestino.innerHTML = `
            <option value="">Selecciona un destino...</option>
        `;

        destinosActuales
            .filter(destino =>
                ['cotizaciones', 'adjudicados'].includes(destino.modulo)
            )
            .forEach(destino => {
                const opcion = document.createElement('option');

                opcion.value = `${destino.modulo}|${destino.registro_id}`;
                opcion.textContent =
                    `${destino.destino} · ${
                        destino.modulo === 'cotizaciones'
                            ? 'Cotizaciones'
                            : 'Adjudicados'
                    }`;

                selectorDestino.appendChild(opcion);
            });
    }

    function abrirModalCarga() {
        if (
            nivelActual !== 'documentos' ||
            !clasificacionActual ||
            !modalCarga
        ) {
            return;
        }

        cargarOpcionesDestino();

        if (textoClasificacion) {
            textoClasificacion.textContent = clasificacionActual.nombre;
        }

        selectorDestino.value = '';

        panelCargaDocumento?.classList.remove('d-none');

        modalCarga.show();
    }

    async function actualizarDocumentosDespuesDeSubir() {
        const parametros = new URLSearchParams({
            folio: folioActual,
            req: reqActual
        });

        const respuesta = await fetch(
            `${ENDPOINT_DOCUMENTOS}?${parametros.toString()}`,
            {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }
        );

        if (!respuesta.ok) {
            throw new Error('No fue posible actualizar los documentos.');
        }

        const resultado = await respuesta.json();

        if (!resultado.success) {
            throw new Error(
                resultado.message || 'No fue posible actualizar los documentos.'
            );
        }

        documentosActuales = resultado.data || [];

        // Permanecer en la clasificación que estaba abierta.
        const documentos = documentosActuales.filter(
            documento =>
                Number(documento.clasificacion_id) ===
                Number(clasificacionActual.id)
        );

        actualizarBreadcrumb();
        renderizarDocumentos(documentos);
    }

    // =====================================================
    // ELIMINAR DOCUMENTO PERMANENTEMENTE
    // =====================================================

    async function eliminarDocumento(id) {

        if (!confirm(
            '¿Estás seguro de eliminar permanentemente este documento?\n\n' +
            'Esta acción también eliminará el archivo físico y no se puede deshacer.'
        )) {
            return;
        }

        try {

            const datos = new FormData();

            datos.append('id', id);

            const respuesta = await fetch(ENDPOINT_ELIMINAR, {
                method: 'POST',
                body: datos,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            });

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.success) {
                throw new Error(
                    resultado.message || 'No fue posible eliminar el documento.'
                );
            }

            // Actualizar los documentos de la carpeta actual.
            await actualizarDocumentosDespuesDeSubir();

            if (typeof toastr !== 'undefined') {
                toastr.success(resultado.message);
            } else {
                alert(resultado.message);
            }

        } catch (error) {

            console.error('Error al eliminar documento:', error);

            if (typeof toastr !== 'undefined') {
                toastr.error(error.message);
            } else {
                alert(error.message);
            }

        }
    }

    // =====================================================
    // CONSULTAR DOCUMENTOS POR FOLIO + REQ
    // =====================================================

    async function abrirCarpeta(folio, req) {
        if (cargando) return;

        cargando = true;

        folioActual = folio;
        reqActual = req;
        nivelActual = 'clasificaciones';
        clasificacionActual = null;
        // Reiniciar filtro al abrir un nuevo folio.
        tipoArchivoActual = 'todos';

        if (filtroTipoArchivo) {
            filtroTipoArchivo.value = 'todos';
        }

        actualizarVisibilidadFiltro();
        actualizarBotonDescarga();
        actualizarBotonCarga();

        gridView.innerHTML = `
            <div class="text-center py-5">
                <div class="spinner-border text-primary"></div>
                <p class="text-muted mt-2">Cargando documentos...</p>
            </div>
        `;

        listView.innerHTML = '';

        try {
            const parametros = new URLSearchParams({
                folio: folio,
                req: req
            });

            const respuesta = await fetch(
                `${ENDPOINT_DOCUMENTOS}?${parametros.toString()}`,
                {
                    method: 'GET',
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest'
                    }
                }
            );

            if (!respuesta.ok) {
                throw new Error(`Error HTTP ${respuesta.status}`);
            }

            const resultado = await respuesta.json();

            if (!resultado.success) {
                throw new Error(
                    resultado.message || 'No fue posible consultar los documentos.'
                );
            }

            documentosActuales = resultado.data || [];

            // =========================================
            // CONSULTAR DESTINOS DISPONIBLES
            // =========================================

            try {
                destinosActuales = await obtenerDestinos(
                    folioActual,
                    reqActual
                );

            } catch (error) {
                console.warn(
                    'No fue posible consultar los destinos de carga:',
                    error
                );

                destinosActuales = [];
            }

            actualizarBreadcrumb();
            renderizarClasificaciones();

        } catch (error) {
            console.error('Error al consultar documentos:', error);

            gridView.innerHTML = `
                <div class="alert alert-danger">
                    No fue posible cargar los documentos.
                    <br>
                    <small>${escaparHTML(error.message)}</small>
                </div>
            `;

        } finally {
            cargando = false;
        }
    }

    // =====================================================
    // ABRIR CLASIFICACIÓN
    // =====================================================

    function abrirClasificacion(id) {
        const clasificacion = clasificaciones.find(
            item => Number(item.id) === Number(id)
        );

        if (!clasificacion) return;

        clasificacionActual = clasificacion;
        nivelActual = 'documentos';
        actualizarVisibilidadFiltro();
        actualizarBotonCarga();

        const documentos = documentosActuales.filter(
            documento =>
                Number(documento.clasificacion_id) === Number(id)
        );

        actualizarBreadcrumb();
        renderizarDocumentos(documentos);
    }

    // =====================================================
    // BREADCRUMB
    // =====================================================

    function actualizarBreadcrumb() {
        if (!breadcrumb) return;

        let html = `
            <li class="breadcrumb-item">
                <a href="#" data-nivel="registros">
                    Todos los registros
                </a>
            </li>
        `;

        if (nivelActual !== 'registros') {
            html += `
                <li class="breadcrumb-item">
                    <a href="#" data-nivel="clasificaciones">
                        Folio: ${escaparHTML(folioActual)}
                        | Req: ${escaparHTML(reqActual)}
                    </a>
                </li>
            `;
        }

        if (nivelActual === 'documentos' && clasificacionActual) {
            html += `
                <li class="breadcrumb-item active" aria-current="page">
                    ${escaparHTML(clasificacionActual.nombre)}
                </li>
            `;
        }

        breadcrumb.innerHTML = html;
    }

    // =====================================================
    // DESCARGAR EXPEDIENTE ZIP
    // =====================================================

    btnDescargar?.addEventListener('click', () => {
        if (!folioActual || !reqActual) {
            return;
        }

        const parametros = new URLSearchParams({
            folio: folioActual,
            req: reqActual
        });

        const url = `${BASE_URL}/documentos/descargar-expediente?${parametros.toString()}`;

        window.location.href = url;
    });

    // =====================================================
    // REGRESAR AL INICIO
    // =====================================================

    function regresarInicio() {
        nivelActual = 'registros';
        folioActual = '';
        reqActual = '';
        documentosActuales = [];
        clasificacionActual = null;
        tipoArchivoActual = 'todos';

        if (filtroTipoArchivo) {
            filtroTipoArchivo.value = 'todos';
        }

        actualizarVisibilidadFiltro();
        actualizarBotonDescarga();
        destinosActuales = [];
        actualizarBotonCarga();

        gridView.innerHTML = contenidoInicialGrid;
        listView.innerHTML = contenidoInicialList;

        if (breadcrumb) {
            breadcrumb.innerHTML = `
                <li class="breadcrumb-item active">
                    Todos los registros
                </li>
            `;
        }

        actualizarContador(
            gridView.querySelectorAll('[data-folio][data-req]').length
        );

        actualizarSinResultados(
            gridView.querySelectorAll('[data-folio][data-req]').length
        );

        if (buscador) buscador.value = '';

        mostrarVista();
    }

    // =====================================================
    // NAVEGACIÓN POR EVENTOS
    // =====================================================

    document.addEventListener('click', event => {

        const botonEliminar = event.target.closest(
            '.btn-eliminar-documento'
        );

        if (botonEliminar) {

            event.preventDefault();
            event.stopPropagation();

            const id = Number(botonEliminar.dataset.id);

            if (id > 0) {
                eliminarDocumento(id);
            }

            return;
        }
        const carpeta = event.target.closest('[data-folio][data-req]');

        if (carpeta && nivelActual === 'registros') {
            event.preventDefault();

            abrirCarpeta(
                carpeta.dataset.folio,
                carpeta.dataset.req
            );

            return;
        }

        const clasificacion = event.target.closest('[data-clasificacion-id]');

        if (clasificacion && nivelActual === 'clasificaciones') {
            event.preventDefault();

            abrirClasificacion(
                clasificacion.dataset.clasificacionId
            );

            return;
        }

        const enlaceBreadcrumb = event.target.closest('[data-nivel]');

        if (enlaceBreadcrumb) {
            event.preventDefault();

            if (enlaceBreadcrumb.dataset.nivel === 'registros') {
                regresarInicio();
            } else if (enlaceBreadcrumb.dataset.nivel === 'clasificaciones') {
                nivelActual = 'clasificaciones';
                clasificacionActual = null;
                actualizarBotonCarga();
                actualizarBreadcrumb();
                renderizarClasificaciones();
            }
        }
    });

    btnInicio?.addEventListener('click', event => {
        event.preventDefault();
        regresarInicio();
    });

    navTodos?.addEventListener('click', event => {
        event.preventDefault();
        regresarInicio();
    });

    // =====================================================
    // CAMBIAR VISTA
    // =====================================================

    btnGrid?.addEventListener('click', () => {
        vistaActual = 'grid';
        mostrarVista();
    });

    btnList?.addEventListener('click', () => {
        vistaActual = 'list';
        mostrarVista();
    });

    // =====================================================
    // BUSCADOR
    // =====================================================

    buscador?.addEventListener('input', () => {
        const termino = buscador.value.trim().toLowerCase();

        const contenedor = vistaActual === 'grid'
            ? gridView
            : listView;

        const elementos = contenedor.querySelectorAll(
            '[data-folio][data-req], [data-clasificacion-id], .card, .list-group-item'
        );

        let visibles = 0;

        elementos.forEach(elemento => {
            const coincide = elemento.textContent
                .toLowerCase()
                .includes(termino);

            elemento.classList.toggle('d-none', !coincide);

            if (coincide) visibles++;
        });

        actualizarSinResultados(visibles);

        // =====================================================
        // EVENTO DEL FILTRO POR TIPO DE ARCHIVO
        // =====================================================

        filtroTipoArchivo?.addEventListener('change', () => {

            tipoArchivoActual = filtroTipoArchivo.value;

            if (nivelActual === 'clasificaciones') {

                renderizarClasificaciones();

            } else if (
                nivelActual === 'documentos' &&
                clasificacionActual
            ) {

                const documentos = documentosActuales.filter(
                    documento =>
                        Number(documento.clasificacion_id) ===
                        Number(clasificacionActual.id)
                );

                renderizarDocumentos(documentos);

            }

        });
        // =====================================================
        // BUSCADOR
        // =====================================================

        buscador?.addEventListener('input', () => {
            const termino = buscador.value.trim().toLowerCase();

            const contenedor = vistaActual === 'grid'
                ? gridView
                : listView;

            const elementos = contenedor.querySelectorAll(
                '[data-folio][data-req], [data-clasificacion-id], .card, .list-group-item'
            );

            let visibles = 0;

            elementos.forEach(elemento => {
                const coincide = elemento.textContent
                    .toLowerCase()
                    .includes(termino);

                elemento.classList.toggle('d-none', !coincide);

                if (coincide) visibles++;
            });

            actualizarSinResultados(visibles);
        });

        // =====================================================
        // EVENTO DEL FILTRO POR TIPO DE ARCHIVO
        // =====================================================

        filtroTipoArchivo?.addEventListener('change', () => {

            tipoArchivoActual = filtroTipoArchivo.value;

            if (nivelActual === 'clasificaciones') {

                renderizarClasificaciones();

            } else if (
                nivelActual === 'documentos' &&
                clasificacionActual
            ) {

                const documentos = documentosActuales.filter(
                    documento =>
                        Number(documento.clasificacion_id) ===
                        Number(clasificacionActual.id)
                );

                renderizarDocumentos(documentos);

            }

        });
    });

    // =====================================================
    // INICIALIZACIÓN
    // =====================================================

    // =====================================================
    // INICIALIZAR HELPER DE DOCUMENTOS
    // =====================================================

    if (typeof inicializarDocumentos === 'function') {

        inicializarDocumentos({
            modulo: 'cotizaciones',

            obtenerDestino: () => {
                const valor = selectorDestino?.value || '';

                if (!valor) return null;

                const [modulo, registroId] = valor.split('|');

                return {
                    modulo,
                    registro_id: Number(registroId)
                };
            },

            obtenerClasificacionId: () => {
                return clasificacionActual?.id || null;
            },

            modulosPermitidos: [
                'cotizaciones',
                'adjudicados'
            ],

            alSubirDocumentos: async () => {
                await actualizarDocumentosDespuesDeSubir();

                modalCarga?.hide();
            },

            btnSubirDocumentoId: 'btn-abrir-carga-documentos',
            btnCancelarDocumentoId: 'btn-cancelar-documento',
            panelCargaDocumentoId: 'panel-carga-documento',
            inputDocumentoArchivoId: 'documento-archivo',
            infoDocumentoArchivoId: 'info-documento-archivo',
            btnConfirmarDocumentoId: 'btn-confirmar-documento'
        });

    } else {
        console.error(
            'No se encontró inicializarDocumentos(). Verifica que documentos.js esté cargado.'
        );
    }

    // =====================================================
    // EVENTOS DEL MODAL
    // =====================================================

    btnAbrirCarga?.addEventListener('click', abrirModalCarga);

    btnCancelarDocumento?.addEventListener('click', () => {
        modalCarga?.hide();
    });

    modalCargaElemento?.addEventListener('hidden.bs.modal', () => {
        panelCargaDocumento?.classList.add('d-none');
    });

    mostrarVista();

    actualizarContador(
        gridView.querySelectorAll('[data-folio][data-req]').length
    );
});
