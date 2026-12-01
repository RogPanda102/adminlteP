
<?php

require_once __DIR__ . '/../config/database.php';

/**
 * Genera y descarga un ZIP con los documentos
 * de los registros recibidos.
 *
 * $registros:
 * [
 *     'cotizaciones' => [1],
 *     'adjudicados'  => [2],
 *     'servicios'    => [3, 4]
 * ]
 */
function descargarDocumentosExpediente(array $registros): void
{
    // =========================
    // VALIDAR ZIP
    // =========================

    if (!class_exists('ZipArchive')) {
        http_response_code(500);
        exit('La extensión ZIP de PHP no está habilitada.');
    }

    // =========================
    // VALIDAR MÓDULOS
    // =========================

    $modulosPermitidos = [
        'cotizaciones',
        'adjudicados',
        'servicios'
    ];

    $registrosValidos = [];

    foreach ($modulosPermitidos as $modulo) {

        $ids = $registros[$modulo] ?? [];

        foreach ($ids as $id) {

            $id = (int) $id;

            if ($id > 0) {
                $registrosValidos[$modulo][] = $id;
            }
        }
    }

    if (empty($registrosValidos)) {
        http_response_code(400);
        exit('No se encontraron registros válidos.');
    }

    // =========================
    // CONSULTAR DOCUMENTOS
    // =========================

    $db = Database::connect();

    $documentos = [];

    $sql = "
        SELECT
            modulo,
            registro_id,
            tipo,
            nombre_original,
            nombre_archivo
        FROM documentos
        WHERE modulo = ?
          AND registro_id = ?
    ";

    $stmt = $db->prepare($sql);

    foreach ($registrosValidos as $modulo => $ids) {

        foreach (array_unique($ids) as $registroId) {

            $stmt->execute([
                $modulo,
                $registroId
            ]);

            $resultados = $stmt->fetchAll(PDO::FETCH_ASSOC);

            foreach ($resultados as $documento) {
                $documentos[] = $documento;
            }
        }
    }

    if (empty($documentos)) {
        http_response_code(404);
        exit('Este expediente no cuenta con archivos adjuntos.');
    }

    // =========================
    // RUTA BASE
    // =========================

    $rutaBase = dirname(__DIR__, 2)
        . DIRECTORY_SEPARATOR
        . 'storage'
        . DIRECTORY_SEPARATOR
        . 'documentos';

    $rutaBaseReal = realpath($rutaBase);

    if ($rutaBaseReal === false) {
        http_response_code(500);
        exit('No se encontró el directorio de documentos.');
    }

    // =========================
    // CREAR ZIP TEMPORAL
    // =========================

    $rutaZip = tempnam(sys_get_temp_dir(), 'expediente_');

    if ($rutaZip === false) {
        http_response_code(500);
        exit('No se pudo crear el archivo ZIP.');
    }

    $zip = new ZipArchive();

    if ($zip->open($rutaZip, ZipArchive::OVERWRITE) !== true) {
        unlink($rutaZip);
        http_response_code(500);
        exit('No se pudo generar el ZIP.');
    }

    $archivosAgregados = 0;

    // =========================
    // AGREGAR ARCHIVOS
    // =========================

    foreach ($documentos as $documento) {

        $modulo = $documento['modulo'];
        $registroId = (int) $documento['registro_id'];
        $tipo = $documento['tipo'];
        $nombreArchivo = $documento['nombre_archivo'];

        // Validar nombre físico
        if (
            basename($nombreArchivo) !== $nombreArchivo ||
            $nombreArchivo === ''
        ) {
            continue;
        }

        $rutaArchivo = $rutaBaseReal
            . DIRECTORY_SEPARATOR . $modulo
            . DIRECTORY_SEPARATOR . $registroId
            . DIRECTORY_SEPARATOR . $tipo
            . DIRECTORY_SEPARATOR . $nombreArchivo;

        $rutaReal = realpath($rutaArchivo);

        $perteneceAlAlmacenamiento = (
            $rutaReal !== false &&
            strpos(
                $rutaReal,
                $rutaBaseReal . DIRECTORY_SEPARATOR
            ) === 0
        );

        if (
            !$perteneceAlAlmacenamiento ||
            !is_file($rutaReal) ||
            !is_readable($rutaReal)
        ) {
            continue;
        }

        $nombreOriginal = basename(
            $documento['nombre_original'] ?: $nombreArchivo
        );

        // Organizar por módulo, registro y tipo
        $rutaInterna = $modulo
            . '/' . $registroId
            . '/' . $tipo
            . '/' . $nombreOriginal;

        // Evitar nombres duplicados dentro del ZIP
        if ($zip->locateName($rutaInterna) !== false) {
            $extension = pathinfo(
                $nombreOriginal,
                PATHINFO_EXTENSION
            );

            $nombreBase = pathinfo(
                $nombreOriginal,
                PATHINFO_FILENAME
            );

            $nombreOriginal = $nombreBase
                . '_' . $documento['nombre_archivo'];

            $rutaInterna = $modulo
                . '/' . $registroId
                . '/' . $tipo
                . '/' . $nombreOriginal;
        }

        $resultadoAdd = $zip->addFile($rutaReal, $rutaInterna);


        if ($resultadoAdd) {
            $archivosAgregados++;
        }
    }

    $zip->close();

    // =========================
    // VERIFICAR RESULTADO
    // =========================

    if ($archivosAgregados === 0) {

        if (is_file($rutaZip)) {
            unlink($rutaZip);
        }

        http_response_code(404);
            exit('No se encontraron archivos disponibles para descargar.');
    }

    // =========================
    // ENVIAR ZIP
    // =========================

    while (ob_get_level() > 0) {
        ob_end_clean();
    }

    header('Content-Type: application/zip');
    header('Content-Length: ' . filesize($rutaZip));
    header(
        'Content-Disposition: attachment; filename="Expediente_documentos.zip"'
    );
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');

    readfile($rutaZip);

    unlink($rutaZip);

    exit;
}
