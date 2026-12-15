
document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const config = window.ADMIN_DOCUMENTOS_CONFIG || {};
    const BASE_URL = (config.baseUrl || '').replace(/\/+$/, '');
    const clasificaciones = config.clasificaciones || [];

    const ENDPOINT_DOCUMENTOS = `${BASE_URL}/cotizaciones/documentos`;
    const ENDPOINT_VER = `${BASE_URL}/cotizaciones/documentos/ver`;

    const gridView = document.getElementById('grid-view');
    const listView = document.getElementById('list-view');
    const buscador = document.getElementById('buscador-documentos');
    const breadcrumb = document.getElementById('breadcrumb-documentos');
    const contador = document.getElementById('contador-documentos');
    const sinResultados = document.getElementById('sin-resultados-documentos');

    const btnInicio = document.getElementById('btn-inicio-documentos');
    const navTodos = document.getElementById('nav-todos-registros');
    const btnGrid = document.getElementById('view-grid');
    const btnList = document.getElementById('view-list');
    const btnDescargar = document.getElementById('btn-descargar-expediente');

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
    let clasificacionActual = null;
    let vistaActual = 'grid';
    let cargando = false;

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
            const htmlGrid = clasificaciones.map(clasificacion => {
                const cantidad = documentosActuales.filter(
                    documento =>
                        Number(documento.clasificacion_id) === Number(clasificacion.id)
                ).length;

                return generarCarpetaHTML(clasificacion, cantidad);
            }).join('');

            const htmlList = clasificaciones.map(clasificacion => {
                const cantidad = documentosActuales.filter(
                    documento =>
                        Number(documento.clasificacion_id) === Number(clasificacion.id)
                ).length;

                return generarCarpetaListaHTML(clasificacion, cantidad);
            }).join('');

            // El contenedor grid-view ya tiene la clase row.
            gridView.innerHTML = htmlGrid;

            listView.innerHTML = `
                <div class="list-group shadow-sm">
                    ${htmlList}
                </div>
            `;

            actualizarContador(clasificaciones.length);
            actualizarSinResultados(clasificaciones.length);
            mostrarVista();
    }

    function renderizarDocumentos(documentos) {
        const htmlGrid = documentos.map(generarDocumentoHTML).join('');
        const htmlList = documentos.map(generarDocumentoListaHTML).join('');

        // El contenedor grid-view ya tiene la clase row.
        gridView.innerHTML = htmlGrid;

        listView.innerHTML = `
            <div class="list-group shadow-sm">
                ${htmlList}
            </div>
        `;

        actualizarContador(documentos.length);
        actualizarSinResultados(documentos.length);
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

                    <div class="card-footer bg-transparent">
                        <a href="${ENDPOINT_VER}?id=${encodeURIComponent(documento.id)}"
                           target="_blank"
                           rel="noopener noreferrer"
                           class="btn btn-sm btn-outline-primary w-100">
                            <i class="bi bi-eye me-1"></i>
                            Abrir documento
                        </a>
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

                <a href="${ENDPOINT_VER}?id=${encodeURIComponent(documento.id)}"
                   target="_blank"
                   rel="noopener noreferrer"
                   class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-eye"></i>
                    Abrir
                </a>
            </div>
        `;
    }

    function renderizarDocumentos(documentos) {
        const htmlGrid = documentos.map(generarDocumentoHTML).join('');
        const htmlList = documentos.map(generarDocumentoListaHTML).join('');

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

        actualizarContador(documentos.length);
        actualizarSinResultados(documentos.length);
        mostrarVista();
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
        actualizarBotonDescarga();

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
        actualizarBotonDescarga();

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
    });

    // =====================================================
    // INICIALIZACIÓN
    // =====================================================

    mostrarVista();

    actualizarContador(
        gridView.querySelectorAll('[data-folio][data-req]').length
    );
});
