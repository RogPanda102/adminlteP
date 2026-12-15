// =====================================================
// HELPER GENERICO DE DOCUMENTOS
// =====================================================

function inicializarDocumentos(config = {}) {

    // =====================================================
    // CONFIGURACION
    // =====================================================

    // URL base de la aplicación.
    const BASE_URL = (
        config.baseUrl ||
        window.APP?.baseUrl ||
        ''
    ).replace(/\/+$/, '') + '/';
    const modulo = config.modulo || '';
    const obtenerRegistroId = config.obtenerRegistroId || (() => null);
    const obtenerRegistrosRelacionados =
        config.obtenerRegistrosRelacionados || (() => []);

    // Nuevas opciones para destinos dinámicos.
    const obtenerDestino = config.obtenerDestino || null;
    const obtenerClasificacionId = config.obtenerClasificacionId || null;
    const alSubirDocumentos = config.alSubirDocumentos || null;

    const modulosPermitidos = config.modulosPermitidos || [
        'cotizaciones',
        'adjudicados',
        'servicios'
    ];

    const btnDocumentosId = config.btnDocumentosId || 'btn-documentos';
    const btnVolverId = config.btnVolverId || '';
    const erpPanelsId = config.erpPanelsId || 'erp-panels';
    const btnSubirDocumentoId = config.btnSubirDocumentoId || 'btn-subir-documento';
    const btnCancelarDocumentoId = config.btnCancelarDocumentoId || 'btn-cancelar-documento';
    const panelCargaDocumentoId = config.panelCargaDocumentoId || 'panel-carga-documento';
    const inputDocumentoArchivoId = config.inputDocumentoArchivoId || 'documento-archivo';
    const infoDocumentoArchivoId = config.infoDocumentoArchivoId || 'info-documento-archivo';
    const selectDocumentoTipoId = config.selectDocumentoTipoId || 'documento-tipo';
    const btnConfirmarDocumentoId = config.btnConfirmarDocumentoId || 'btn-confirmar-documento';

    // =====================================================
    // ELEMENTOS
    // =====================================================

    const btnDocumentos = document.getElementById(btnDocumentosId);
    const btnVolver = document.getElementById(btnVolverId);
    const erpPanels = document.getElementById(erpPanelsId);
    const btnSubirDocumento = document.getElementById(btnSubirDocumentoId);
    const btnCancelarDocumento = document.getElementById(btnCancelarDocumentoId);
    const panelCargaDocumento = document.getElementById(panelCargaDocumentoId);
    const inputDocumentoArchivo = document.getElementById(inputDocumentoArchivoId);
    const infoDocumentoArchivo = document.getElementById(infoDocumentoArchivoId);
    const selectDocumentoTipo = document.getElementById(selectDocumentoTipoId);
    const btnConfirmarDocumento = document.getElementById(btnConfirmarDocumentoId);

    const zonaArrastreDocumentos =
        document.getElementById('zona-arrastre-documentos');

    const btnSeleccionarDocumentos =
        document.getElementById('btn-seleccionar-documentos');

    // Archivos seleccionados, conservando el archivo original como referencia.
    let archivosDocumentoSeleccionados = [];

    // Estado individual de cada archivo.
    const estadoCompresionDocumentos = new WeakMap();

    // Cola de archivos pendientes de compresión.
    let colaProcesamientoDocumentos = [];
    let procesandoArchivosDocumento = false;
    let subiendoDocumentos = false;

    // =====================================================
    // CONSTANTES
    // =====================================================

    const contenedores = [
        'solicitud',
        'cotizacion',
        'evidencia',
        'factura',
        'entrega',
        'otro'
    ];

    const extensionesPermitidas = [
        'pdf', 'jpg', 'jpeg', 'png',
        'doc', 'docx', 'xls', 'xlsx'
    ];

    const mimesPermitidos = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    const maximoBytes = 5 * 1024 * 1024;

    // =====================================================
    // UTILIDADES
    // =====================================================

    function escaparHTML(valor) {
        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[caracter]);
    }

    function formatearTamanoDocumento(bytes) {
        bytes = Number(bytes);

        if (!bytes || bytes <= 0) {
            return '0 B';
        }

        const unidades = ['B', 'KB', 'MB', 'GB'];
        const indice = Math.min(
            Math.floor(Math.log(bytes) / Math.log(1024)),
            unidades.length - 1
        );

        return (
            bytes / Math.pow(1024, indice)
        ).toFixed(indice === 0 ? 0 : 2) + ' ' + unidades[indice];
    }

    // =====================================================
    // COMPRESION DE IMAGENES EN EL NAVEGADOR
    // =====================================================

    function crearBlobCanvas(canvas, tipo, calidad) {
        return new Promise((resolve, reject) => {
            canvas.toBlob(
                blob => {
                    if (!blob) {
                        reject(new Error('No se pudo procesar la imagen.'));
                        return;
                    }

                    resolve(blob);
                },
                tipo,
                calidad
            );
        });
    }

    
    async function comprimirImagenDocumento(
        archivo,
        onProgress = () => {}
    ) {
        const tipo = archivo.type;
        const esJPEG = tipo === 'image/jpeg';
        const esPNG = tipo === 'image/png';

        if (!esJPEG && !esPNG) {
            return {
                archivo,
                comprimido: false,
                errorPeso: archivo.size > maximoBytes,
                tamanoOriginal: archivo.size
            };
        }

        let imagenURL = null;

        try {
            imagenURL = URL.createObjectURL(archivo);

            const imagen = new Image();

            await new Promise((resolve, reject) => {
                imagen.onload = resolve;
                imagen.onerror = () => reject(
                    new Error('No se pudo abrir la imagen.')
                );

                imagen.src = imagenURL;
            });

            const anchoOriginal = imagen.naturalWidth;
            const altoOriginal = imagen.naturalHeight;

            if (!anchoOriginal || !altoOriginal) {
                throw new Error('La imagen no tiene dimensiones válidas.');
            }

            let mejorArchivo = archivo;

            // Reducir progresivamente las dimensiones.
            const escalas = [
                1, 0.85, 0.70, 0.55, 0.40,
                0.30, 0.22, 0.15, 0.10
            ];

            // En JPEG también se reduce la calidad.
            // En PNG se conservan los colores y la transparencia.
            const calidades = esJPEG
                ? [0.85, 0.70, 0.55, 0.40, 0.30]
                : [undefined];

            const totalPasos = escalas.length * calidades.length;
            let pasosCompletados = 0;

            for (const escala of escalas) {
                const canvas = document.createElement('canvas');

                canvas.width = Math.max(
                    1,
                    Math.round(anchoOriginal * escala)
                );

                canvas.height = Math.max(
                    1,
                    Math.round(altoOriginal * escala)
                );

                const contexto = canvas.getContext('2d');

                if (!contexto) {
                    throw new Error('No se pudo procesar la imagen.');
                }

                contexto.drawImage(
                    imagen,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                for (const calidad of calidades) {
                    const blob = await crearBlobCanvas(
                        canvas,
                        tipo,
                        calidad
                    );

                    const candidato = new File(
                        [blob],
                        archivo.name,
                        {
                            type: tipo,
                            lastModified: archivo.lastModified
                        }
                    );

                    // Conservar la versión de menor tamaño encontrada.
                    if (candidato.size < mejorArchivo.size) {
                        mejorArchivo = candidato;
                    }

                    // Actualizar el avance de cada prueba realizada.
                    pasosCompletados++;

                    onProgress(
                        Math.round((pasosCompletados / totalPasos) * 100)
                    );

                    // Detenerse cuando ya cumple el límite.
                    if (candidato.size <= maximoBytes) {
                        onProgress(100);
                        return {
                            archivo: candidato,
                            comprimido: candidato !== archivo,
                            errorPeso: false,
                            tamanoOriginal: archivo.size
                        };
                    }
                }

                // Liberar memoria del lienzo antes de continuar.
                canvas.width = 1;
                canvas.height = 1;
            }

            // Si no alcanza el límite, conservar la mejor versión obtenida.
            return {
                archivo: mejorArchivo,
                comprimido: mejorArchivo !== archivo,
                errorPeso: mejorArchivo.size > maximoBytes,
                tamanoOriginal: archivo.size
            };

        } catch (error) {
            console.error(
                `Error al comprimir ${archivo.name}:`,
                error
            );

            return {
                archivo,
                comprimido: false,
                errorPeso: true,
                tamanoOriginal: archivo.size
            };

        } finally {
            if (imagenURL) {
                URL.revokeObjectURL(imagenURL);
            }
        }
    }


    function obtenerContenedor(tipo) {
        return document.getElementById(`documentos-${tipo}`);
    }

    function mostrarAviso(mensaje) {
        if (typeof toastr !== 'undefined') {
            toastr.warning(mensaje);
        } else {
            console.warn(mensaje);
        }
    }
    
    // =====================================================
    // COMPRESION REAL DE PDF EN EL NAVEGADOR
    // =====================================================

    async function comprimirPDFDocumento(
        archivo,
        onProgress = () => {}
    ) {
        if (
            typeof pdfjsLib === 'undefined' ||
            typeof window.jspdf === 'undefined'
        ) {
            console.error('PDF.js o jsPDF no están cargados.');

            return {
                archivo,
                comprimido: false,
                errorPeso: archivo.size > maximoBytes,
                tamanoOriginal: archivo.size
            };
        }

        let mejorArchivo = archivo;
        let pdfCargado = null;

        // Cada intento reduce progresivamente la calidad y resolución.
        const intentos = [
            { escala: 1.4, calidad: 0.75 },
            { escala: 1.2, calidad: 0.65 },
            { escala: 1.0, calidad: 0.55 },
            { escala: 0.85, calidad: 0.45 },
            { escala: 0.70, calidad: 0.35 }
        ];

        try {
            const datos = new Uint8Array(
                await archivo.arrayBuffer()
            );

            pdfCargado = await pdfjsLib.getDocument({
                data: datos
            }).promise;

            const { jsPDF } = window.jspdf;

            const totalPasos = intentos.length * pdfCargado.numPages;
            let pasosCompletados = 0;

            for (const intento of intentos) {
                let documentoNuevo = null;

                try {
                    for (
                        let numeroPagina = 1;
                        numeroPagina <= pdfCargado.numPages;
                        numeroPagina++
                    ) {
                        const pagina = await pdfCargado.getPage(
                            numeroPagina
                        );

                        const vistaBase = pagina.getViewport({
                            scale: 1
                        });

                        const vista = pagina.getViewport({
                            scale: intento.escala
                        });

                        const canvas = document.createElement('canvas');

                        canvas.width = Math.max(
                            1,
                            Math.ceil(vista.width)
                        );

                        canvas.height = Math.max(
                            1,
                            Math.ceil(vista.height)
                        );

                        const contexto = canvas.getContext('2d', {
                            alpha: false
                        });

                        if (!contexto) {
                            throw new Error(
                                'No se pudo crear el lienzo del PDF.'
                            );
                        }

                        contexto.fillStyle = '#FFFFFF';
                        contexto.fillRect(
                            0,
                            0,
                            canvas.width,
                            canvas.height
                        );

                        await pagina.render({
                            canvasContext: contexto,
                            viewport: vista
                        }).promise;

                        const imagen = canvas.toDataURL(
                            'image/jpeg',
                            intento.calidad
                        );

                        if (!documentoNuevo) {
                            documentoNuevo = new jsPDF({
                                orientation:
                                    vistaBase.width > vistaBase.height
                                        ? 'landscape'
                                        : 'portrait',
                                unit: 'pt',
                                format: [
                                    vistaBase.width,
                                    vistaBase.height
                                ],
                                compress: true
                            });
                        } else {
                            documentoNuevo.addPage([
                                vistaBase.width,
                                vistaBase.height
                            ]);
                        }

                        documentoNuevo.addImage(
                            imagen,
                            'JPEG',
                            0,
                            0,
                            vistaBase.width,
                            vistaBase.height,
                            undefined,
                            'FAST'
                        );

                        // Liberar memoria de la página procesada.
                        canvas.width = 1;
                        canvas.height = 1;
                        pagina.cleanup();

                        // Actualizar avance del procesamiento.
                        pasosCompletados++;

                        onProgress(
                            Math.round((pasosCompletados / totalPasos) * 100)
                        );
                    }

                    const blob = documentoNuevo.output('blob');
                    const candidato = new File(
                        [blob],
                        archivo.name,
                        {
                            type: 'application/pdf',
                            lastModified: archivo.lastModified
                        }
                    );

                    if (candidato.size < mejorArchivo.size) {
                        mejorArchivo = candidato;
                    }

                    // Detenerse si ya cumple el límite.
                    if (candidato.size <= maximoBytes) {
                        onProgress(100);
                        return {
                            archivo: candidato,
                            comprimido: true,
                            errorPeso: false,
                            tamanoOriginal: archivo.size
                        };
                    }

                } finally {
                    documentoNuevo = null;
                }
            }
            onProgress(100);
            return {
                archivo: mejorArchivo,
                comprimido: mejorArchivo !== archivo,
                errorPeso: mejorArchivo.size > maximoBytes,
                tamanoOriginal: archivo.size
            };

        } catch (error) {
            console.error(
                `Error al comprimir el PDF ${archivo.name}:`,
                error
            );

            return {
                archivo,
                comprimido: false,
                errorPeso: archivo.size > maximoBytes,
                tamanoOriginal: archivo.size
            };

        } finally {
            if (pdfCargado) {
                await pdfCargado.destroy();
            }
        }
    }

    // =====================================================
    // ARCHIVOS SELECCIONADOS
    // =====================================================

    function limpiarArchivosSeleccionados() {
        archivosDocumentoSeleccionados = [];
        colaProcesamientoDocumentos = [];

        if (inputDocumentoArchivo) {
            inputDocumentoArchivo.value = '';
        }

        if (infoDocumentoArchivo) {
            infoDocumentoArchivo.innerHTML = '';
            infoDocumentoArchivo.classList.add('d-none');
        }

        zonaArrastreDocumentos?.classList.remove(
            'border-primary',
            'bg-primary-subtle'
        );
    }

    function obtenerExtension(nombre) {
        const partes = String(nombre || '').split('.');

        return partes.length > 1
            ? partes.pop().toLowerCase()
            : '';
    }
    // =====================================================
    // ARCHIVOS SELECCIONADOS Y COLA DE PROCESAMIENTO
    // =====================================================

    function calcularReduccionDocumento(original, final) {
        if (!original || final === undefined || final >= original) {
            return 0;
        }

        return Math.round(((original - final) / original) * 100);
    }
    

    function actualizarEstadoDocumento(archivoOriginal, cambios) {
        const estado = estadoCompresionDocumentos.get(archivoOriginal);

        if (!estado) return;

        estadoCompresionDocumentos.set(archivoOriginal, {
            ...estado,
            ...cambios
        });

        renderizarArchivosDocumento();
    }

    async function agregarArchivosDocumento(listaArchivos) {
        const archivos = Array.from(listaArchivos || []);

        if (!archivos.length) return;

        if (subiendoDocumentos) {
            mostrarAviso('Espera a que termine la subida actual.');
            return;
        }

        for (const archivo of archivos) {
            const extension = obtenerExtension(archivo.name);

            if (!extensionesPermitidas.includes(extension)) {
                mostrarAviso(
                    `${archivo.name}: la extensión no está permitida.`
                );
                continue;
            }

            if (
                archivo.type &&
                !mimesPermitidos.includes(archivo.type)
            ) {
                mostrarAviso(
                    `${archivo.name}: el tipo de archivo no está permitido.`
                );
                continue;
            }

            const duplicado = archivosDocumentoSeleccionados.some(
                existente =>
                    existente.name === archivo.name &&
                    existente.size === archivo.size &&
                    existente.lastModified === archivo.lastModified
            );

            if (duplicado) continue;

            archivosDocumentoSeleccionados.push(archivo);

            estadoCompresionDocumentos.set(archivo, {
                status: archivo.size > maximoBytes
                    ? 'pendiente'
                    : 'listo',
                archivoFinal: archivo,
                comprimido: false,
                errorPeso: false,
                tamanoOriginal: archivo.size,
                progreso: 0,
                mensaje: ''
            });

            if (archivo.size > maximoBytes) {
                colaProcesamientoDocumentos.push(archivo);
            }
        }

        // Mostrar inmediatamente todos los archivos seleccionados.
        renderizarArchivosDocumento();

        if (btnConfirmarDocumento) {
            btnConfirmarDocumento.disabled =
                archivosDocumentoSeleccionados.some(archivo => {
                    const estado = estadoCompresionDocumentos.get(archivo);

                    return estado?.status === 'pendiente' ||
                        estado?.status === 'comprimiendo';
                });
        }

        // Iniciar el procesamiento sin bloquear nuevas selecciones.
        procesarColaDocumentos();
    }

    async function procesarColaDocumentos() {
        if (procesandoArchivosDocumento) return;

        procesandoArchivosDocumento = true;

        try {
            while (colaProcesamientoDocumentos.length) {
                const archivoOriginal = colaProcesamientoDocumentos.shift();

                // El usuario pudo quitar el archivo antes de procesarlo.
                if (!archivosDocumentoSeleccionados.includes(archivoOriginal)) {
                    continue;
                }
                let ultimoProgreso = 0;

                const reportarProgreso = porcentaje => {
                    if (
                        porcentaje === 100 ||
                        porcentaje - ultimoProgreso >= 2
                    ) {
                        ultimoProgreso = porcentaje;

                        actualizarEstadoDocumento(archivoOriginal, {
                            status: 'comprimiendo',
                            progreso: porcentaje,
                            mensaje: `Comprimiendo archivo... ${porcentaje}%`
                        });
                    }
                };

                actualizarEstadoDocumento(archivoOriginal, {
                    status: 'comprimiendo',
                    mensaje: 'Comprimiendo archivo...'
                });

                const extension = obtenerExtension(archivoOriginal.name);

                let resultado = {
                    archivo: archivoOriginal,
                    comprimido: false,
                    errorPeso: archivoOriginal.size > maximoBytes,
                    tamanoOriginal: archivoOriginal.size
                };

                try {
                    const esImagen = ['jpg', 'jpeg', 'png'].includes(extension);
                    if (esImagen) {
                        resultado = await comprimirImagenDocumento(
                            archivoOriginal,
                            reportarProgreso
                        );
                    } else if (extension === 'pdf') {

                        resultado = await comprimirPDFDocumento(
                            archivoOriginal,
                            reportarProgreso
                        );
                    }
                } catch (error) {
                    console.error(error);
                }

                const archivoFinal = resultado.archivo || archivoOriginal;

                actualizarEstadoDocumento(archivoOriginal, {
                    status: resultado.errorPeso ? 'error' : 'listo',
                    archivoFinal,
                    comprimido: archivoFinal.size < archivoOriginal.size,
                    errorPeso: resultado.errorPeso,
                    tamanoOriginal: archivoOriginal.size,
                    progreso: 0,
                    mensaje: resultado.errorPeso
                        ? 'No se pudo reducir a 5 MB o menos.'
                        : ''
                });
            }
        } finally {
            procesandoArchivosDocumento = false;

            // Por seguridad, procesar cualquier archivo que haya entrado
            // justo al terminar la cola anterior.
            if (colaProcesamientoDocumentos.length) {
                procesarColaDocumentos();
            }

            if (btnConfirmarDocumento) {
                const hayPendientes = archivosDocumentoSeleccionados.some(
                    archivo => {
                        const estado = estadoCompresionDocumentos.get(archivo);
                        return estado?.status === 'pendiente' ||
                            estado?.status === 'comprimiendo';
                    }
                );

                btnConfirmarDocumento.disabled = hayPendientes;
            }
        }
    }

    function actualizarBotonConfirmarDocumento() {
        if (!btnConfirmarDocumento) return;

        const hayPendientes = archivosDocumentoSeleccionados.some(archivo => {
            const estado = estadoCompresionDocumentos.get(archivo);

            return estado?.status === 'pendiente' ||
                estado?.status === 'comprimiendo';
        });

        btnConfirmarDocumento.disabled = hayPendientes;
    }

    // =====================================================
    // RENDERIZAR ARCHIVOS SELECCIONADOS
    // =====================================================

    function renderizarArchivosDocumento() {
        if (!infoDocumentoArchivo) return;

        infoDocumentoArchivo.innerHTML = '';

        if (!archivosDocumentoSeleccionados.length) {
            infoDocumentoArchivo.classList.add('d-none');
            return;
        }

        const encabezado = document.createElement('div');
        encabezado.className =
            'd-flex justify-content-between align-items-center mb-2';

        const titulo = document.createElement('span');
        titulo.className = 'fw-semibold small';
        titulo.textContent =
            `Archivos seleccionados (${archivosDocumentoSeleccionados.length})`;

        const quitarTodos = document.createElement('button');
        quitarTodos.type = 'button';
        quitarTodos.className = 'btn btn-sm btn-link text-danger';
        quitarTodos.textContent = 'Quitar todos';

        quitarTodos.addEventListener('click', () => {
            limpiarArchivosSeleccionados();
            colaProcesamientoDocumentos = [];
            actualizarBotonConfirmarDocumento();
        });

        encabezado.append(titulo, quitarTodos);
        infoDocumentoArchivo.appendChild(encabezado);

        archivosDocumentoSeleccionados.forEach((archivo, indice) => {
            const estado = estadoCompresionDocumentos.get(archivo) || {
                status: 'listo',
                archivoFinal: archivo,
                comprimido: false,
                errorPeso: false,
                tamanoOriginal: archivo.size
            };

            const fila = document.createElement('div');
            fila.className =
                'border rounded p-2 mb-2 erp-documento-fila';

            const contenido = document.createElement('div');
            contenido.className = 'd-flex align-items-start gap-2';

            const icono = document.createElement('i');
            icono.className =
                estado.status === 'error' ||
                estado.status === 'fallido'
                    ? 'bi bi-exclamation-triangle-fill text-danger fs-4'
                    : estado.status === 'subiendo' ||
                        estado.status === 'comprimiendo' ||
                        estado.status === 'pendiente'
                        ? 'bi bi-arrow-repeat text-primary fs-4'
                        : 'bi bi-file-earmark-check text-success fs-4';

            const detalles = document.createElement('div');
            detalles.className = 'flex-grow-1 overflow-hidden';

            const nombre = document.createElement('div');
            nombre.className = 'fw-semibold small text-break';
            nombre.textContent = archivo.name;

            const tamano = document.createElement('div');
            tamano.className = 'text-muted small';

            if (estado.comprimido) {
                const reduccion = calcularReduccionDocumento(
                    estado.tamanoOriginal,
                    estado.archivoFinal.size
                );

                tamano.textContent =
                    `${formatearTamanoDocumento(estado.tamanoOriginal)} → ` +
                    `${formatearTamanoDocumento(estado.archivoFinal.size)} · ` +
                    `${reduccion}% de reducción`;
            } else {
                tamano.textContent =
                    formatearTamanoDocumento(archivo.size);
            }

            detalles.append(nombre, tamano);
            
            if (
                estado.status === 'pendiente' ||
                estado.status === 'comprimiendo' ||
                estado.status === 'subiendo'
            ) {
                const mensaje = document.createElement('div');

                mensaje.className =
                    estado.status === 'subiendo'
                        ? 'small text-primary mt-1'
                        : 'small text-primary mt-1';

                mensaje.textContent = estado.status === 'subiendo'
                    ? `Subiendo archivo... ${estado.progreso || 0}%`
                    : estado.status === 'pendiente'
                        ? 'Esperando procesamiento...'
                        : `Comprimiendo archivo... ${estado.progreso || 0}%`;

                const progreso = document.createElement('div');
                progreso.className = 'progress mt-2';
                progreso.style.height = '6px';

                const barra = document.createElement('div');

                barra.className = estado.status === 'subiendo'
                    ? 'progress-bar'
                    : 'progress-bar progress-bar-striped progress-bar-animated';

                barra.style.width = (
                        estado.status === 'subiendo' ||
                        estado.status === 'comprimiendo'
                    )
                        ? `${estado.progreso || 0}%`
                        : '100%';

                barra.setAttribute('role', 'progressbar');
                barra.setAttribute(
                    'aria-valuenow',
                    (
                        estado.status === 'subiendo' ||
                        estado.status === 'comprimiendo'
                    )
                        ? estado.progreso || 0
                        : 100
                );
                barra.setAttribute('aria-valuemin', '0');
                barra.setAttribute('aria-valuemax', '100');

                progreso.appendChild(barra);
                detalles.append(mensaje, progreso);
            }

            if (
                estado.status === 'error' ||
                estado.status === 'fallido'
            ) {
                const error = document.createElement('div');
                error.className = 'text-danger small mt-1';
                error.textContent = estado.mensaje ||
                    'No se pudo procesar el archivo.';
                detalles.appendChild(error);
            }

            const quitar = document.createElement('button');
            quitar.type = 'button';
            quitar.className = 'btn btn-sm btn-outline-danger';
            quitar.title = 'Quitar archivo';
            quitar.setAttribute('aria-label', `Quitar ${archivo.name}`);
            quitar.innerHTML = '<i class="bi bi-x-lg"></i>';

            quitar.addEventListener('click', () => {
                archivosDocumentoSeleccionados.splice(indice, 1);

                colaProcesamientoDocumentos =
                    colaProcesamientoDocumentos.filter(
                        pendiente => pendiente !== archivo
                    );

                renderizarArchivosDocumento();
                actualizarBotonConfirmarDocumento();
            });

            contenido.append(icono, detalles, quitar);
            fila.appendChild(contenido);
            infoDocumentoArchivo.appendChild(fila);
        });

        infoDocumentoArchivo.classList.remove('d-none');
    }

    // =====================================================
    // SELECCION MANUAL
    // =====================================================

    btnSeleccionarDocumentos?.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        inputDocumentoArchivo?.click();
    });

    // Pulsar el area abre el selector, excepto si se pulsa
    // directamente el boton de seleccion.
    zonaArrastreDocumentos?.addEventListener('click', event => {
        if (event.target.closest('#btn-seleccionar-documentos')) {
            return;
        }

        inputDocumentoArchivo?.click();
    });

    inputDocumentoArchivo?.addEventListener('change', function () {
        agregarArchivosDocumento(this.files);

        // Se limpia el input, no la lista en memoria.
        // Asi se puede seleccionar otra vez el mismo archivo.
        this.value = '';
    });

    // =====================================================
    // ARRASTRAR Y SOLTAR
    // =====================================================

    // Se usa document en fase de captura para evitar que el navegador
    // abra o descargue los archivos al soltarlos.
    function esArrastreDeArchivos(event) {
        return Array.from(event.dataTransfer?.types || []).includes('Files');
    }

    function obtenerZonaArrastre(event) {
        if (!(event.target instanceof Element)) {
            return null;
        }

        return event.target.closest('#zona-arrastre-documentos');
    }

    document.addEventListener('dragenter', event => {
        if (!esArrastreDeArchivos(event)) {
            return;
        }

        event.preventDefault();

        const zona = obtenerZonaArrastre(event);

        if (zona) {
            zona.classList.add('border-primary', 'bg-primary-subtle');
        }
    }, true);

    document.addEventListener('dragover', event => {
        if (!esArrastreDeArchivos(event)) {
            return;
        }

        // Evita que el navegador abra el archivo arrastrado.
        event.preventDefault();

        const zona = obtenerZonaArrastre(event);

        if (zona) {
            event.dataTransfer.dropEffect = 'copy';

            zona.classList.add('border-primary', 'bg-primary-subtle');
        } else {
            event.dataTransfer.dropEffect = 'none';
        }
    }, true);

    document.addEventListener('dragleave', event => {
        if (!esArrastreDeArchivos(event)) {
            return;
        }

        const zona = obtenerZonaArrastre(event);

        if (!zona) {
            return;
        }

        // Mantener el resaltado si el cursor pasa a un elemento hijo.
        if (
            event.relatedTarget instanceof Node &&
            zona.contains(event.relatedTarget)
        ) {
            return;
        }

        zona.classList.remove('border-primary', 'bg-primary-subtle');
    }, true);

    document.addEventListener('drop', event => {
        if (!esArrastreDeArchivos(event)) {
            return;
        }

        // Impide que el navegador navegue al archivo soltado.
        event.preventDefault();
        event.stopPropagation();

        const zona = obtenerZonaArrastre(event);

        if (zona) {
            zona.classList.remove('border-primary', 'bg-primary-subtle');

            const archivos = event.dataTransfer?.files;

            if (archivos?.length) {
                agregarArchivosDocumento(archivos);
            }
        }
    }, true);

    // =====================================================
    // MOSTRAR CARGANDO / VACIO
    // =====================================================

    function mostrarCargando() {
        contenedores.forEach(tipo => {
            const container = obtenerContenedor(tipo);

            if (!container) return;

            container.innerHTML = `
                <div class="text-muted small text-center py-3">
                    Cargando documentos...
                </div>
            `;
        });
    }

    function limpiarContenedores() {
        contenedores.forEach(tipo => {
            const container = obtenerContenedor(tipo);

            if (container) {
                container.innerHTML = '';
            }
        });
    }

    function mostrarSinDocumentos() {
        contenedores.forEach(tipo => {
            const container = obtenerContenedor(tipo);

            if (!container) return;

            container.innerHTML = `
                <div class="text-muted small text-center py-3">
                    No hay documentos registrados.
                </div>
            `;
        });
    }

    // =====================================================
    // CARGAR DOCUMENTOS
    // =====================================================

    async function cargarDocumentos() {
        const registroId = obtenerRegistroId();

        if (!registroId) {
            toastr.error('No se encontro el registro.');
            return;
        }

        if (erpPanels) {
            erpPanels.style.transform = 'translateX(-50%)';
        }

        mostrarCargando();

        try {
            let documentos = [];

            const urlPrincipal =
                `${BASE_URL}${modulo}/documentos` +
                `?modulo=${encodeURIComponent(modulo)}` +
                `&registro_id=${encodeURIComponent(registroId)}`;

            const responsePrincipal = await fetch(urlPrincipal);
            const jsonPrincipal = await responsePrincipal.json();

            if (!responsePrincipal.ok || !jsonPrincipal.success) {
                throw new Error(
                    jsonPrincipal.message ||
                    'Error al cargar los documentos.'
                );
            }

            documentos = [...(jsonPrincipal.data || [])];

            const relacionados = obtenerRegistrosRelacionados() || [];

            for (const relacionado of relacionados) {
                if (
                    !relacionado ||
                    !relacionado.modulo ||
                    !relacionado.registro_id
                ) {
                    continue;
                }

                const urlRelacionado =
                    `${BASE_URL}${relacionado.modulo}/documentos` +
                    `?modulo=${encodeURIComponent(relacionado.modulo)}` +
                    `&registro_id=${encodeURIComponent(relacionado.registro_id)}`;

                const responseRelacionado = await fetch(urlRelacionado);
                const jsonRelacionado = await responseRelacionado.json();

                if (!responseRelacionado.ok || !jsonRelacionado.success) {
                    throw new Error(
                        jsonRelacionado.message ||
                        'Error al cargar documentos relacionados.'
                    );
                }

                documentos.push(...(jsonRelacionado.data || []));
            }

            limpiarContenedores();

            if (!documentos.length) {
                mostrarSinDocumentos();
                return;
            }

            documentos.forEach(doc => {
                const container = obtenerContenedor(doc.tipo);

                if (!container) return;

                const nombreOriginal = doc.nombre_original || 'Documento';
                const extension = (doc.extension || '').toLowerCase();

                const fecha = doc.fecha_creacion
                    ? new Date(doc.fecha_creacion).toLocaleString('es-MX')
                    : '';

                const tamano = doc.tamano
                    ? formatearTamanoDocumento(doc.tamano)
                    : '';

                let origen = config.obtenerOrigen
                    ? config.obtenerOrigen(doc)
                    : doc.modulo;

                if (!origen) {
                    origen = 'Documento';
                }

                const urlDocumento =
                    `${BASE_URL}${doc.modulo}/documentos/ver` +
                    `?id=${encodeURIComponent(doc.id)}`;

                const esImagen = ['jpg', 'jpeg', 'png'].includes(extension);
                const esPdf = extension === 'pdf';

                let vistaPrevia = '';

                if (esImagen) {
                    vistaPrevia = `
                        <div class="documento-preview erp-documento-preview"
                            style="
                                display:none;
                                position:absolute;
                                z-index:9999;
                                right:100%;
                                top:50%;
                                transform:translateY(-50%);
                                margin-right:8px;
                                width:220px;
                                padding:6px;
                                border-radius:6px;
                                box-shadow:0 4px 14px rgba(0,0,0,.15);
                            ">
                            <img
                                src="${urlDocumento}"
                                alt="${escaparHTML(nombreOriginal)}"
                                style="display:block;width:100%;max-height:180px;object-fit:contain;border-radius:4px;"
                            >
                            <div class="text-muted small text-center mt-1 text-truncate">
                                ${escaparHTML(nombreOriginal)}
                            </div>
                        </div>
                    `;
                } else if (esPdf) {
                    vistaPrevia = `
                        <div class="documento-preview erp-documento-preview"
                            style="
                                display:none;
                                position:absolute;
                                z-index:9999;
                                right:100%;
                                top:50%;
                                transform:translateY(-50%);
                                margin-right:8px;
                                width:260px;
                                height:220px;
                                padding:4px;
                                border-radius:6px;
                                box-shadow:0 4px 14px rgba(0,0,0,.15);
                                overflow:hidden;
                            ">
                            <iframe
                                src="${urlDocumento}"
                                title="${escaparHTML(nombreOriginal)}"
                                style="width:100%;height:100%;border:0;"
                            ></iframe>
                        </div>
                    `;
                } else {
                    vistaPrevia = `
                        <div class="documento-preview erp-documento-preview"
                            style="
                                display:none;
                                position:absolute;
                                z-index:9999;
                                right:100%;
                                top:50%;
                                transform:translateY(-50%);
                                margin-right:8px;
                                width:220px;
                                padding:18px 10px;
                                border-radius:6px;
                                box-shadow:0 4px 14px rgba(0,0,0,.15);
                                text-align:center;
                            ">
                            <i class="bi bi-file-earmark-text" style="font-size:48px;"></i>
                            <div class="small fw-semibold mt-2 text-break">
                                ${escaparHTML(nombreOriginal)}
                            </div>
                            <div class="text-muted small mt-1">
                                ${escaparHTML(extension.toUpperCase())}
                            </div>
                        </div>
                    `;
                }

                container.insertAdjacentHTML('beforeend', `
                    <div class="border rounded p-2 mb-2 erp-documento-fila">
                        <div class="d-flex align-items-start gap-2">
                            <div class="fs-4 text-primary">📄</div>

                            <div class="flex-grow-1">
                                <div class="fw-semibold text-break">
                                    ${escaparHTML(nombreOriginal)}
                                </div>

                                <div class="text-muted small">
                                    ${escaparHTML(doc.extension || '')}
                                    ${tamano ? ' · ' + escaparHTML(tamano) : ''}
                                </div>

                                <div class="text-muted small">
                                    ${escaparHTML(fecha)}
                                    ${doc.usuario_nombre
                                        ? ' · ' + escaparHTML(doc.usuario_nombre)
                                        : ''}
                                </div>

                                <div class="text-muted small mt-1">
                                    <i class="bi bi-folder2-open me-1"></i>
                                    ${escaparHTML(origen)}
                                </div>
                            </div>

                            <div class="position-relative" style="z-index:1000;">
                                ${vistaPrevia}

                                <button
                                    type="button"
                                    class="btn btn-sm btn-outline-primary btn-ver-documento"
                                    data-documento-id="${escaparHTML(doc.id)}"
                                    data-url-documento="${escaparHTML(urlDocumento)}"
                                >
                                    <i class="bi bi-eye me-1"></i>
                                    Ver
                                </button>
                            </div>
                        </div>
                    </div>
                `);
            });

        } catch (error) {
            console.error(error);

            contenedores.forEach(tipo => {
                const container = obtenerContenedor(tipo);

                if (!container) return;

                container.innerHTML = `
                    <div class="text-danger small text-center py-3">
                        Error al cargar los documentos.
                    </div>
                `;
            });
        }
    }

    // =====================================================
    // MOSTRAR / OCULTAR MINIATURAS
    // =====================================================

    document.addEventListener('mouseover', event => {
        const boton = event.target.closest('.btn-ver-documento');

        if (!boton) return;

        const contenedor = boton.parentElement;
        const preview = contenedor?.querySelector('.documento-preview');

        if (preview) {
            preview.style.display = 'block';
        }
    });

    document.addEventListener('mouseout', event => {
        const boton = event.target.closest('.btn-ver-documento');

        if (!boton) return;

        if (
            event.relatedTarget &&
            boton.contains(event.relatedTarget)
        ) {
            return;
        }

        const contenedor = boton.parentElement;
        const preview = contenedor?.querySelector('.documento-preview');

        if (preview) {
            preview.style.display = 'none';
        }
    });

    // =====================================================
    // VER DOCUMENTO
    // =====================================================

    document.addEventListener('click', event => {
        const boton = event.target.closest('.btn-ver-documento');

        if (!boton) return;

        const url = boton.dataset.urlDocumento;

        if (!url) {
            toastr.error('No se encontro la ruta del documento.');
            return;
        }

        window.open(url, '_blank');
    });

    // =====================================================
    // ABRIR DOCUMENTOS
    // =====================================================

    btnDocumentos?.addEventListener('click', cargarDocumentos);

    // =====================================================
    // VOLVER AL REGISTRO
    // =====================================================

    btnVolver?.addEventListener('click', () => {
        if (!erpPanels) return;

        erpPanels.style.transform = 'translateX(0)';
    });

    // =====================================================
    // MOSTRAR PANEL DE CARGA
    // =====================================================

    btnSubirDocumento?.addEventListener('click', () => {
        panelCargaDocumento?.classList.remove('d-none');
    });

    // =====================================================
    // CANCELAR CARGA
    // =====================================================

    btnCancelarDocumento?.addEventListener('click', () => {
        limpiarArchivosSeleccionados();

        if (selectDocumentoTipo) {
            selectDocumentoTipo.value = '';
        }

        panelCargaDocumento?.classList.add('d-none');
    });

    // =====================================================
    // ENVIAR DOCUMENTOS
    // =====================================================

    function subirDocumentoConProgreso(
        archivo,
        archivoReferencia,
        clasificacionId,
        moduloDestino,
        registroId
    ) {
        return new Promise((resolve, reject) => {
            const formData = new FormData();

            formData.append('modulo', moduloDestino);
            formData.append('registro_id', registroId);
            formData.append('clasificacion_id', clasificacionId);
            formData.append('archivo', archivo);

            const xhr = new XMLHttpRequest();

            xhr.open(
                'POST',
                `${BASE_URL}${moduloDestino}/documentos/subir`
            );

            xhr.upload.addEventListener('progress', event => {
                if (!event.lengthComputable) return;

                const porcentaje = Math.round(
                    (event.loaded / event.total) * 100
                );

                actualizarEstadoDocumento(archivoReferencia, {
                    status: 'subiendo',
                    progreso: porcentaje,
                    mensaje: `Subiendo... ${porcentaje}%`
                });
            });

            xhr.addEventListener('load', () => {
                let json;

                try {
                    json = JSON.parse(xhr.responseText);
                } catch (error) {
                    reject(
                        new Error('El servidor devolvió una respuesta inválida.')
                    );
                    return;
                }

                if (
                    xhr.status < 200 ||
                    xhr.status >= 300 ||
                    !json.success
                ) {
                    reject(
                        new Error(
                            json.message ||
                            'No fue posible subir el documento.'
                        )
                    );
                    return;
                }

                resolve(json);
            });

            xhr.addEventListener('error', () => {
                reject(new Error('Error de conexión al subir el documento.'));
            });

            xhr.addEventListener('abort', () => {
                reject(new Error('La subida del documento fue cancelada.'));
            });

            xhr.send(formData);
        });
    }


    
    btnConfirmarDocumento?.addEventListener('click', async () => {

        const clasificacionId = obtenerClasificacionId
            ? obtenerClasificacionId()
            : selectDocumentoTipo?.value || '';
        const archivos = [...archivosDocumentoSeleccionados];

        if (!clasificacionId) {
            toastr.warning('Selecciona la clasificación del documento.');
            selectDocumentoTipo?.focus();
            return;
        }

        if (!archivos.length) {
            toastr.warning('Selecciona al menos un archivo.');
            btnSeleccionarDocumentos?.focus();
            return;
        }

        // Validar archivos que todavía superan los 5 MB.
        const archivosPesados = archivos.filter(archivo => {
            const estado = estadoCompresionDocumentos.get(archivo);

            return (
                !estado ||
                estado.errorPeso ||
                estado.archivoFinal.size > maximoBytes
            );
        });

        if (archivosPesados.length) {
            toastr.warning(
                'No se pueden subir los archivos que superan los 5 MB. ' +
                'Elimínalos de la selección para continuar.'
            );
            return;
        }

        const destino = obtenerDestino
            ? obtenerDestino()
            : {
                modulo,
                registro_id: obtenerRegistroId()
            };

        const moduloDestino = destino?.modulo || '';
        const registroId = destino?.registro_id || null;

        if (
            !modulosPermitidos.includes(moduloDestino) ||
            !registroId ||
            Number(registroId) <= 0
        ) {
            toastr.error('Selecciona un destino válido para los documentos.');
            return;
        }

        const textoOriginal = btnConfirmarDocumento.innerHTML;
        const archivosFallidos = [];
        let archivosGuardados = 0;

        btnConfirmarDocumento.disabled = true;
        subiendoDocumentos = true;

        try {
            for (let i = 0; i < archivos.length; i++) {

                const archivoOriginal = archivos[i];

                // Puede haber sido retirado de la selección.
                if (
                    !archivosDocumentoSeleccionados.includes(
                        archivoOriginal
                    )
                ) {
                    continue;
                }

                const estado = estadoCompresionDocumentos.get(
                    archivoOriginal
                );

                const archivoFinal = estado.archivoFinal;

                btnConfirmarDocumento.innerHTML = `
                    <span class="spinner-border spinner-border-sm me-1"
                        role="status"></span>
                    Enviando ${i + 1} de ${archivos.length}...
                `;

                actualizarEstadoDocumento(archivoOriginal, {
                    status: 'subiendo',
                    progreso: 0,
                    mensaje: 'Preparando subida...'
                });

                try {
                    await subirDocumentoConProgreso(
                        archivoFinal,
                        archivoOriginal,
                        clasificacionId,
                        moduloDestino,
                        registroId
                    );

                    archivosGuardados++;

                    // Retirar únicamente el archivo que se guardó.
                    archivosDocumentoSeleccionados =
                        archivosDocumentoSeleccionados.filter(
                            seleccionado =>
                                seleccionado !== archivoOriginal
                        );

                    renderizarArchivosDocumento();

                } catch (error) {
                    console.error(
                        `Error al subir ${archivoOriginal.name}:`,
                        error
                    );

                    actualizarEstadoDocumento(archivoOriginal, {
                        status: 'fallido',
                        mensaje: error.message,
                        progreso: 0
                    });

                    archivosFallidos.push({
                        archivo: archivoOriginal,
                        mensaje: error.message
                    });
                }
            }

            if (archivosGuardados > 0) {
                if (alSubirDocumentos) {
                    await alSubirDocumentos();
                } else {
                    await cargarDocumentos();
                }
            }

            if (archivosFallidos.length === 0) {

                toastr.success(
                    `Se guardaron ${archivosGuardados} archivo(s) correctamente.`
                );

                limpiarArchivosSeleccionados();

                if (selectDocumentoTipo) {
                    selectDocumentoTipo.value = '';
                }

                panelCargaDocumento?.classList.add('d-none');

            } else {

                toastr.warning(
                    `Se guardaron ${archivosGuardados} de ${archivos.length}. ` +
                    `${archivosFallidos.length} archivo(s) no se pudieron guardar.`
                );

                renderizarArchivosDocumento();

                console.error(
                    'Archivos que no se guardaron:',
                    archivosFallidos
                );
            }

        } catch (error) {
            console.error(error);

            toastr.error(
                error.message || 'Error al enviar los documentos.'
            );

        } finally {
            subiendoDocumentos = false;
            btnConfirmarDocumento.disabled = false;
            btnConfirmarDocumento.innerHTML = textoOriginal;
        }
    });


    // =====================================================
    // FUNCIONES PUBLICAS
    // =====================================================

    return {
        cargarDocumentos,
        formatearTamanoDocumento
    };
}