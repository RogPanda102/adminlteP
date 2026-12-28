
<?php

$registros = $registros ?? [];
$clasificaciones = $clasificaciones ?? [];

$totalRegistros = count($registros);

?>

<div class="app-content">
    <div class="container-fluid">
        <div class="row g-3">

            <!-- =========================================
                 NAVEGACIÓN LATERAL
            ========================================== -->
            <div class="col-lg-3">

                <div class="d-grid gap-2 mb-3">

                    <button
                        class="btn btn-primary"
                        type="button"
                        id="btn-inicio-documentos">

                        <i class="bi bi-house me-1"></i>
                        Todos los registros

                    </button>

                </div>

                <div class="card">

                    <div class="list-group list-group-flush">

                        <a
                            href="#"
                            id="nav-todos-registros"
                            class="list-group-item list-group-item-action active">

                            <i class="bi bi-folder2-open me-2"></i>
                            Todos los registros

                            <span class="badge text-bg-primary float-end">
                                <?= $totalRegistros ?>
                            </span>

                        </a>

                    </div>

                </div>

                <!-- Clasificaciones -->
                <div class="card mt-3">

                    <div class="card-body">

                        <p class="fw-semibold mb-3 small">
                            <i class="bi bi-folder2 me-1"></i>
                            Clasificaciones disponibles
                        </p>

                        <?php if (!empty($clasificaciones)): ?>

                            <?php foreach ($clasificaciones as $clasificacion): ?>

                                <div class="d-flex align-items-center mb-2 small">

                                    <i class="bi bi-folder-fill text-warning me-2"></i>

                                    <?= htmlspecialchars(
                                        $clasificacion['nombre'],
                                        ENT_QUOTES,
                                        'UTF-8'
                                    ) ?>

                                </div>

                            <?php endforeach; ?>

                        <?php else: ?>

                            <p class="text-muted small mb-0">
                                No hay clasificaciones disponibles.
                            </p>

                        <?php endif; ?>

                    </div>

                </div>

            </div>

            <!-- =========================================
                 EXPLORADOR PRINCIPAL
            ========================================== -->
            <div class="col-lg-9">

                <div class="card">

                    <!-- ENCABEZADO -->
                    <div class="card-header d-flex flex-wrap gap-2 align-items-center">

                        <nav aria-label="breadcrumb" class="flex-grow-1">

                            <ol
                                class="breadcrumb mb-0"
                                id="breadcrumb-documentos">

                                <li class="breadcrumb-item active" aria-current="page">

                                    <i class="bi bi-house me-1"></i>
                                    Todos los registros

                                </li>

                            </ol>

                        </nav>

                        <!-- DESCARGAR EXPEDIENTE -->
                        <button
                            type="button"
                            class="btn btn-success btn-sm d-none"
                            id="btn-descargar-expediente">

                            <i class="bi bi-file-earmark-zip me-1"></i>
                            Descargar ZIP

                        </button>

                        <!-- BOTÓN AGREGAR DOCUMENTOS -->
                        <button
                            type="button"
                            class="btn btn-sm btn-primary"
                            id="btn-abrir-carga-documentos"
                            disabled>

                            <i class="bi bi-cloud-arrow-up me-1"></i>
                            Agregar documentos

                        </button>

                        <!-- BUSCADOR -->
                        <div class="input-group input-group-sm" style="width: 17rem">

                            <span class="input-group-text">
                                <i class="bi bi-search"></i>
                            </span>

                            <input
                                type="search"
                                class="form-control"
                                id="buscador-documentos"
                                placeholder="Buscar folio o REQ..."
                                aria-label="Buscar registros">

                        </div>

                        <!-- TIPO DE VISTA -->
                        <div
                            class="btn-group btn-group-sm"
                            role="group"
                            aria-label="Tipo de vista">

                            <input
                                type="radio"
                                class="btn-check"
                                name="view"
                                id="view-grid"
                                checked>

                            <label
                                class="btn btn-outline-secondary"
                                for="view-grid">

                                <i class="bi bi-grid-3x3-gap"></i>

                            </label>

                            <input
                                type="radio"
                                class="btn-check"
                                name="view"
                                id="view-list">

                            <label
                                class="btn btn-outline-secondary"
                                for="view-list">

                                <i class="bi bi-list-ul"></i>

                            </label>

                        </div>

                    </div>

                    <!-- CONTENIDO -->
                    <div class="card-body">
                        <!-- FILTRO POR TIPO DE ARCHIVO -->
                        <div
                            id="contenedor-filtro-tipo-archivo"
                            class="mb-3 d-none">

                            <div class="row align-items-center g-2">

                                <div class="col-auto">
                                    <label
                                        for="filtro-tipo-archivo"
                                        class="form-label mb-0 fw-semibold small">

                                        <i class="bi bi-funnel me-1"></i>
                                        Tipo de archivo:

                                    </label>
                                </div>

                                <div class="col-12 col-sm-5 col-md-4 col-lg-3">

                                    <select
                                        id="filtro-tipo-archivo"
                                        class="form-select form-select-sm">

                                        <option value="todos">Todos los archivos</option>
                                        <option value="pdf">PDF</option>
                                        <option value="office">Office</option>
                                        <option value="otros">Otros</option>

                                    </select>

                                </div>

                                <div class="col-auto">

                                    <small
                                        id="contador-filtro-tipo-archivo"
                                        class="text-muted">
                                    </small>

                                </div>

                            </div>

                        </div>

                        <!-- =================================
                             VISTA CUADRÍCULA
                        ================================== -->
                        <div
                            id="grid-view"
                            class="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3">

                            <?php if (!empty($registros)): ?>

                                <?php foreach ($registros as $registro): ?>

                                    <?php
                                    $folio = trim((string) ($registro['folio'] ?? ''));
                                    $req = trim((string) ($registro['req'] ?? ''));

                                    $totalDocumentos = (int) (
                                        $registro['total_documentos'] ?? 0
                                    );

                                    $nombreCarpeta =
                                        'FOLIO: ' .
                                        ($folio !== '' ? $folio : 'SIN FOLIO') .
                                        ' | REQ: ' .
                                        ($req !== '' ? $req : 'SIN REQ');
                                    ?>

                                    <div class="col item-registro-documento">

                                        <a
                                            href="#"
                                            class="card text-center text-decoration-none text-body h-100 carpeta-registro"
                                            data-folio="<?= htmlspecialchars($folio, ENT_QUOTES, 'UTF-8') ?>"
                                            data-req="<?= htmlspecialchars($req, ENT_QUOTES, 'UTF-8') ?>">

                                            <div class="card-body d-flex flex-column justify-content-center pb-2">

                                                <i
                                                    class="bi bi-folder-fill text-warning display-5 mb-3"
                                                    aria-hidden="true"></i>

                                                <p class="card-title fw-semibold small text-break mb-1">

                                                    FOLIO:
                                                    <?= $folio !== ''
                                                        ? htmlspecialchars($folio, ENT_QUOTES, 'UTF-8')
                                                        : 'SIN FOLIO' ?>

                                                </p>

                                                <p class="small text-secondary text-break mb-0">

                                                    REQ:
                                                    <?= $req !== ''
                                                        ? htmlspecialchars($req, ENT_QUOTES, 'UTF-8')
                                                        : 'SIN REQ' ?>

                                                </p>

                                            </div>

                                            <div class="card-footer bg-transparent small text-secondary py-2">

                                                <div class="d-flex justify-content-center align-items-center">

                                                    <span>
                                                        <i class="bi bi-file-earmark me-1"></i>
                                                        <?= $totalDocumentos ?>
                                                        <?= $totalDocumentos === 1
                                                            ? 'documento'
                                                            : 'documentos' ?>
                                                    </span>

                                                </div>

                                            </div>

                                        </a>

                                    </div>

                                <?php endforeach; ?>

                            <?php else: ?>

                                <div class="col-12">

                                    <div class="text-center py-5">

                                        <i class="bi bi-folder2-open display-3 text-secondary"></i>

                                        <h6 class="mt-3">
                                            No hay registros disponibles
                                        </h6>

                                        <p class="text-muted small mb-0">
                                            Los registros con FOLIO y REQ aparecerán aquí.
                                        </p>

                                    </div>

                                </div>

                            <?php endif; ?>

                        </div>

                        <!-- =================================
                             VISTA LISTA
                        ================================== -->
                        <div id="list-view" class="d-none">

                            <div class="table-responsive">

                                <table class="table table-hover align-middle mb-0">

                                    <thead>
                                        <tr>
                                            <th>Carpeta</th>
                                            <th>Documentos</th>
                                            <th class="text-end">Acción</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        <?php if (!empty($registros)): ?>

                                            <?php foreach ($registros as $registro): ?>

                                                <?php
                                                $folio = trim((string) ($registro['folio'] ?? ''));
                                                $req = trim((string) ($registro['req'] ?? ''));

                                                $totalDocumentos = (int) (
                                                    $registro['total_documentos'] ?? 0
                                                );
                                                ?>

                                                <tr
                                                    class="fila-registro-documento carpeta-registro"
                                                    role="button"
                                                    tabindex="0"
                                                    data-folio="<?= htmlspecialchars($folio, ENT_QUOTES, 'UTF-8') ?>"
                                                    data-req="<?= htmlspecialchars($req, ENT_QUOTES, 'UTF-8') ?>">

                                                    <td>

                                                        <i class="bi bi-folder-fill text-warning me-2"></i>

                                                        <span class="fw-medium">
                                                            FOLIO:
                                                            <?= $folio !== ''
                                                                ? htmlspecialchars($folio, ENT_QUOTES, 'UTF-8')
                                                                : 'SIN FOLIO' ?>
                                                        </span>

                                                        <div class="small text-secondary ms-4">
                                                            REQ:
                                                            <?= $req !== ''
                                                                ? htmlspecialchars($req, ENT_QUOTES, 'UTF-8')
                                                                : 'SIN REQ' ?>
                                                        </div>

                                                    </td>

                                                    <td>

                                                        <span class="badge text-bg-secondary">
                                                            <?= $totalDocumentos ?>
                                                        </span>

                                                    </td>

                                                    <td class="text-end">

                                                        <button
                                                            type="button"
                                                            class="btn btn-sm btn-outline-primary btn-abrir-registro">

                                                            <i class="bi bi-folder2-open"></i>
                                                            Abrir

                                                        </button>

                                                    </td>

                                                </tr>

                                            <?php endforeach; ?>

                                        <?php else: ?>

                                            <tr>
                                                <td colspan="3" class="text-center text-muted py-4">
                                                    No hay registros disponibles.
                                                </td>
                                            </tr>

                                        <?php endif; ?>

                                    </tbody>

                                </table>

                            </div>

                        </div>

                        <!-- SIN RESULTADOS -->
                        <div
                            id="sin-resultados-documentos"
                            class="text-center py-5 d-none">

                            <i class="bi bi-search display-4 text-secondary"></i>

                            <h6 class="mt-3">
                                No se encontraron resultados
                            </h6>

                            <p class="text-muted small mb-0">
                                Intenta buscar con otro FOLIO o REQ.
                            </p>

                        </div>

                    </div>

                    <!-- PIE -->
                    <div class="card-footer text-secondary small">

                        <span id="contador-documentos">
                            <?= $totalRegistros ?>
                            <?= $totalRegistros === 1 ? 'carpeta' : 'carpetas' ?>
                        </span>

                    </div>

                </div>

            </div>

        </div>
    </div>
</div>

<!-- =========================================
     MODAL PARA AGREGAR DOCUMENTOS
========================================== -->
<div
    class="modal fade"
    id="modal-carga-documentos"
    tabindex="-1"
    aria-labelledby="titulo-modal-carga-documentos"
    aria-hidden="true">

    <div class="modal-dialog modal-dialog-centered modal-lg">

        <div class="modal-content">

            <!-- ENCABEZADO -->
            <div class="modal-header">

                <div>
                    <h5
                        class="modal-title"
                        id="titulo-modal-carga-documentos">

                        <i class="bi bi-cloud-arrow-up me-2"></i>
                        Agregar documentos

                    </h5>

                    <p class="text-muted small mb-0">
                        Selecciona el registro al que pertenecerán los documentos.
                    </p>
                </div>

                <button
                    type="button"
                    class="btn-close"
                    data-bs-dismiss="modal"
                    aria-label="Cerrar">
                </button>

            </div>

            <!-- CONTENIDO -->
            <div class="modal-body">
                <div id="panel-carga-documento" class="d-none">

                    <!-- DESTINO -->
                    <div class="mb-3">

                        <label
                            for="destino-documento"
                            class="form-label fw-semibold">

                            Destino de los documentos

                        </label>

                        <select
                            class="form-select"
                            id="destino-documento">

                            <option value="">
                                Selecciona un destino...
                            </option>

                        </select>

                        <div class="form-text">
                            Solo se mostrarán registros de Cotizaciones y Adjudicados
                            asociados al FOLIO y REQ actuales.
                        </div>

                    </div>

                    <!-- CLASIFICACIÓN -->
                    <div class="mb-3">

                        <label class="form-label fw-semibold">
                            Clasificación
                        </label>

                        <div
                            class="form-control bg-body-secondary"
                            id="clasificacion-documento-actual">

                            Sin clasificación seleccionada

                        </div>

                        <div class="form-text">
                            La clasificación corresponde a la carpeta que tienes abierta.
                        </div>

                    </div>

                    <hr>

                    <!-- ZONA DE ARRASTRE -->
                    <div
                        id="zona-arrastre-documentos"
                        class="border border-2 border-dashed rounded text-center p-4 mb-3"
                        role="button"
                        tabindex="0">

                        <i class="bi bi-cloud-arrow-up display-4 text-primary"></i>

                        <p class="fw-semibold mt-2 mb-1">
                            Arrastra tus archivos aquí
                        </p>

                        <p class="text-muted small mb-3">
                            O selecciona los archivos desde tu equipo.
                        </p>

                        <button
                            type="button"
                            class="btn btn-outline-primary btn-sm"
                            id="btn-seleccionar-documentos">

                            <i class="bi bi-folder2-open me-1"></i>
                            Seleccionar archivos

                        </button>

                        <input
                            type="file"
                            id="documento-archivo"
                            class="d-none"
                            multiple
                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx">

                        <p class="text-muted small mt-3 mb-0">
                            PDF, JPG, JPEG, PNG, DOC, DOCX, XLS y XLSX.
                            Máximo 5 MB por archivo después de la compresión.
                        </p>

                    </div>

                    <!-- ARCHIVOS SELECCIONADOS -->
                    <div
                        id="info-documento-archivo"
                        class="d-none">
                    </div>

                </div>

            </div>

            <!-- PIE -->
            <div class="modal-footer">

                <button
                    type="button"
                    class="btn btn-outline-secondary"
                    id="btn-cancelar-documento">

                    Cancelar

                </button>

                <button
                    type="button"
                    class="btn btn-primary"
                    id="btn-confirmar-documento"
                    disabled>

                    <i class="bi bi-cloud-upload me-1"></i>
                    Subir documentos

                </button>

            </div>

        </div>

    </div>

</div>

<script>
    window.ADMIN_DOCUMENTOS_CONFIG = {
        baseUrl: <?= json_encode(rtrim(BASE_URL, '/')) ?>,
        clasificaciones: <?= json_encode(
            $clasificaciones ?? $datos['clasificaciones'] ?? [],
            JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
        ) ?>
    };
</script>

<script src="<?= BASE_URL ?>assets/js/especificos/documentos/administrador_documentos.js?v=1"></script>