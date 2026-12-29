<?php

require_once __DIR__ . '/../BaseController.php';
require_once __DIR__ . '/../../models/Documentos.php';
require_once __DIR__ . '/../../services/DocumentosService.php';
require_once __DIR__ . '/../../helpers/descarga_documentos.php';

class DocumentosController extends BaseController
{
    protected $permitido = true;

    // =========================
    // Constructor
    // =========================
    public function __construct()
    {
        if (!isset($_SESSION['logueado'])) {
            $this->permitido = false;
        }
    }

    // =========================
    // VISTA GENERAL DE DOCUMENTOS
    // =========================
    public function index()
    {
        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {

            header('Location: ' . BASE_URL . 'login');
            exit;

        }

        // =========================
        // DATOS GENERALES
        // =========================
        $datos = array();

        // =========================
        // USUARIO
        // =========================
        $datos['nombre_usuario'] =
            $_SESSION['usuario_nombre'] ?? '';

        $datos['foto_usuario'] =
            BASE_URL . 'assets/upload/usuarios/' .
            ($_SESSION['foto_usuario'] ?? '');

        // =========================
        // MÓDULO
        // =========================
        $datos['nombre_pagina'] = 'Documentos';
        $datos['tarea'] = 'Documentos';

        // =========================
        // BREADCRUMB
        // =========================
        $breadcrumb = array(
            array(
                'tarea' => 'Documentos',
                'href'  => '#'
            )
        );

        $datos['breadcrumb'] = breadcrumb(
            $datos['tarea'],
            $breadcrumb
        );

        // =========================
        // CLASIFICACIONES
        // =========================
        $modelo = new Documentos();

        $datos['clasificaciones'] =
            $modelo->obtenerClasificacionesActivas();

        // =========================
        // REGISTROS DEL GESTOR
        // =========================
        $datos['registros'] =
            $modelo->obtenerRegistrosGestor();

        // =========================
        // VISTA
        // =========================
        $this->render(
            'operaciones/documentos/administrador_documentos',
            $datos
        );
    }



    // =========================
    // OBTENER DOCUMENTOS AJAX
    // =========================
    public function documentos()
    {
        header('Content-Type: application/json; charset=utf-8');

        if (!$this->permitido) {
            http_response_code(403);

            echo json_encode([
                'success' => false,
                'message' => 'No autorizado'
            ]);

            exit;
        }

        $modelo = new Documentos();

        // =================================
        // CONSULTA AGRUPADA POR FOLIO Y REQ
        // =================================
        if (
            isset($_GET['folio']) &&
            isset($_GET['req'])
        ) {
            $folio = trim($_GET['folio']);
            $req = trim($_GET['req']);

            $documentos = $modelo->obtenerPorFolioReq(
                $folio,
                $req
            );

            echo json_encode([
                'success' => true,
                'data' => $documentos
            ]);

            exit;
        }

        // =================================
        // CONSULTA ORIGINAL POR MÓDULO
        // Se conserva para los paneles
        // individuales de documentos.
        // =================================
        $modulo = trim($_GET['modulo'] ?? '');

        $registro_id = (int) (
            $_GET['registro_id'] ?? 0
        );

        $modulosPermitidos = [
            'cotizaciones',
            'servicios',
            'adjudicados'
        ];

        if (
            !in_array($modulo, $modulosPermitidos, true) ||
            $registro_id <= 0
        ) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Datos inválidos'
            ]);

            exit;
        }

        $documentos = $modelo->obtenerPorRegistro(
            $modulo,
            $registro_id
        );

        echo json_encode([
            'success' => true,
            'data' => $documentos
        ]);

        exit;
    }


    // =========================
    // OBTENER DESTINOS DE CARGA AJAX
    // =========================
    public function destinos()
    {
        header('Content-Type: application/json; charset=utf-8');

        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {
            http_response_code(403);

            echo json_encode([
                'success' => false,
                'message' => 'No autorizado'
            ]);

            exit;
        }

        // =========================
        // MÉTODO
        // =========================
        if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
            http_response_code(405);

            echo json_encode([
                'success' => false,
                'message' => 'Método no permitido'
            ]);

            exit;
        }

        // =========================
        // DATOS
        // =========================
        $folio = trim($_GET['folio'] ?? '');
        $req = trim($_GET['req'] ?? '');

        if ($folio === '' || $req === '') {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Folio y requisición son obligatorios'
            ]);

            exit;
        }

        // =========================
        // CONSULTAR DESTINOS
        // =========================
        $modelo = new Documentos();

        $destinos = $modelo->obtenerDestinosPorFolioReq(
            $folio,
            $req
        );

        // =========================
        // RESPUESTA
        // =========================
        echo json_encode([
            'success' => true,
            'data' => $destinos
        ]);

        exit;
    }




    // =========================
    // VER DOCUMENTO
    // =========================
    public function ver()
    {
        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {
            http_response_code(403);
            exit('No autorizado');
        }


        // =========================
        // OBTENER ID
        // =========================
        $documentoId = (int) (
            $_GET['id'] ?? 0
        );


        // =========================
        // VALIDAR ID
        // =========================
        if ($documentoId <= 0) {
            http_response_code(400);
            exit('Documento inválido');
        }


        // =========================
        // OBTENER DOCUMENTO
        // =========================
        $modelo = new Documentos();

        $documento = $modelo->obtenerPorId(
            $documentoId
        );


        // =========================
        // DOCUMENTO NO EXISTE
        // =========================
        if (!$documento) {
            http_response_code(404);
            exit('Documento no encontrado');
        }


        // =========================
        // DATOS DEL DOCUMENTO
        // =========================
        $modulo = $documento['modulo'] ?? '';
        $registroId = (int) (
            $documento['registro_id'] ?? 0
        );
        $tipo = $documento['tipo'] ?? '';
        $nombreArchivo = $documento['nombre_archivo'] ?? '';
        $mime = $documento['mime'] ?? 'application/octet-stream';


        // =========================
        // VALIDAR DATOS
        // =========================
        $modulosPermitidos = [
            'cotizaciones',
            'servicios',
            'adjudicados'
        ];

        $tiposPermitidos = [
            'solicitud',
            'cotizacion',
            'entrega',
            'factura',
            'evidencia',
            'otro'
        ];


        if (
            !in_array(
                $modulo,
                $modulosPermitidos,
                true
            ) ||
            !in_array(
                $tipo,
                $tiposPermitidos,
                true
            ) ||
            $registroId <= 0 ||
            $nombreArchivo === ''
        ) {
            http_response_code(400);
            exit('Datos del documento inválidos');
        }


        // =========================
        // VALIDAR NOMBRE FÍSICO
        // =========================
        if (
            basename($nombreArchivo) !== $nombreArchivo
        ) {
            http_response_code(400);
            exit('Nombre de archivo inválido');
        }


        // =========================
        // RUTA FÍSICA
        // =========================
        $rutaBase =
            dirname(__DIR__, 3)
            . DIRECTORY_SEPARATOR
            . 'storage'
            . DIRECTORY_SEPARATOR
            . 'documentos';


        $rutaArchivo =
            $rutaBase
            . DIRECTORY_SEPARATOR
            . $modulo
            . DIRECTORY_SEPARATOR
            . $registroId
            . DIRECTORY_SEPARATOR
            . $tipo
            . DIRECTORY_SEPARATOR
            . $nombreArchivo;


        // =========================
        // VERIFICAR ARCHIVO
        // =========================
        if (!is_file($rutaArchivo)) {
            http_response_code(404);
            exit('Archivo no encontrado');
        }


        // =========================
        // VERIFICAR LECTURA
        // =========================
        if (!is_readable($rutaArchivo)) {
            http_response_code(403);
            exit('No se puede acceder al archivo');
        }


        // =========================
        // LIMPIAR BUFFER
        // =========================
        while (ob_get_level() > 0) {
            ob_end_clean();
        }


        // =========================
        // INFORMACIÓN DEL ARCHIVO
        // =========================
        $tamano = filesize($rutaArchivo);

        if ($tamano === false) {
            http_response_code(500);
            exit('No se pudo determinar el tamaño del archivo');
        }


        // =========================
        // MIME
        // =========================
        $finfo = new finfo(
            FILEINFO_MIME_TYPE
        );

        $mimeReal = $finfo->file(
            $rutaArchivo
        );


        if ($mimeReal) {
            $mime = $mimeReal;
        }


        // =========================
        // NOMBRE ORIGINAL
        // =========================
        $nombreOriginal =
            $documento['nombre_original']
            ?? $nombreArchivo;


        // =========================
        // HEADERS
        // =========================
        header(
            'Content-Type: ' . $mime
        );

        header(
            'Content-Length: ' . $tamano
        );

        header(
            'Content-Disposition: inline; filename="' .
            addslashes($nombreOriginal) .
            '"'
        );

        header(
            'X-Content-Type-Options: nosniff'
        );

        header(
            'Cache-Control: private, max-age=0, must-revalidate'
        );


        // =========================
        // ENVIAR ARCHIVO
        // =========================
        readfile($rutaArchivo);

        exit;
    }

    // =========================
    // DESCARGAR EXPEDIENTE ZIP
    // =========================
    public function descargarExpediente()
    {
        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {
            http_response_code(403);
            exit('No autorizado');
        }

        // =========================
        // OBTENER FOLIO Y REQ
        // =========================
        $folio = trim($_GET['folio'] ?? '');
        $req = trim($_GET['req'] ?? '');

        if ($folio === '' || $req === '') {
            http_response_code(400);
            exit('FOLIO o REQ inválido.');
        }

        // =========================
        // OBTENER REGISTROS
        // =========================
        $modelo = new Documentos();

        $resultados = $modelo->obtenerIdsPorFolioReq(
            $folio,
            $req
        );

        if (empty($resultados)) {
            http_response_code(404);
            exit('No se encontraron registros para este expediente.');
        }

        // =========================
        // ORGANIZAR IDs POR MÓDULO
        // =========================
        $registros = [
            'cotizaciones' => [],
            'adjudicados'  => [],
            'servicios'    => []
        ];

        foreach ($resultados as $registro) {

            $modulo = $registro['modulo'];
            $registroId = (int) $registro['registro_id'];

            if (
                isset($registros[$modulo]) &&
                $registroId > 0
            ) {
                $registros[$modulo][] = $registroId;
            }
        }

        // =========================
        // DESCARGAR ZIP
        // =========================
        descargarDocumentosExpediente($registros);
    }



    public function subirDocumento()
    {
        header('Content-Type: application/json');

        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {
            http_response_code(403);

            echo json_encode([
                'success' => false,
                'message' => 'No autorizado'
            ]);

            exit;
        }

        // =========================
        // MÉTODO
        // =========================
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);

            echo json_encode([
                'success' => false,
                'message' => 'Método no permitido'
            ]);

            exit;
        }

        // =========================
        // DATOS
        // =========================
        $modulo = trim($_POST['modulo'] ?? '');

        $registro_id = (int) (
            $_POST['registro_id'] ?? 0
        );

        $clasificacion_id = (int) (
            $_POST['clasificacion_id'] ?? 0
        );

        // =========================
        // VALIDAR MÓDULO
        // =========================
        $modulosPermitidos = [
            'cotizaciones',
            'servicios',
            'adjudicados'
        ];

        if (
            !in_array($modulo, $modulosPermitidos, true) ||
            $registro_id <= 0 ||
            $clasificacion_id <= 0
        ) {
            echo json_encode([
                'success' => false,
                'message' => 'Datos del documento inválidos'
            ]);

            exit;
        }

        // =========================
        // OBTENER CLASIFICACIÓN
        // =========================
        $modelo = new Documentos();

        $clasificacion = $modelo->obtenerClasificacionPorId(
            $clasificacion_id
        );

        if (
            !$clasificacion ||
            (int) $clasificacion['activo'] !== 1
        ) {
            echo json_encode([
                'success' => false,
                'message' => 'La clasificación seleccionada no existe o está desactivada.'
            ]);

            exit;
        }

        // =========================
        // VALIDAR ARCHIVO
        // =========================
        if (
            !isset($_FILES['archivo']) ||
            $_FILES['archivo']['error'] !== UPLOAD_ERR_OK
        ) {
            echo json_encode([
                'success' => false,
                'message' => 'No se recibió correctamente el archivo'
            ]);

            exit;
        }

        $archivo = $_FILES['archivo'];

        // =========================
        // MIME REAL
        // =========================
        $finfo = new finfo(FILEINFO_MIME_TYPE);

        $mimeReal = $finfo->file(
            $archivo['tmp_name']
        );

        // =========================
        // TIPOS MIME PERMITIDOS
        // =========================
        $mimesPermitidos = [
            'application/pdf',
            'image/jpeg',
            'image/png',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        ];

        // =========================
        // VALIDAR MIME
        // =========================
        if (
            !in_array($mimeReal, $mimesPermitidos, true)
        ) {
            echo json_encode([
                'success' => false,
                'message' => 'El tipo de archivo no está permitido.',
                'data' => [
                    'mime' => $mimeReal
                ]
            ]);

            exit;
        }

        // =========================
        // VALIDAR TAMAÑO
        // =========================
        $maximoBytes = 5 * 1024 * 1024;

        if ($archivo['size'] > $maximoBytes) {
            echo json_encode([
                'success' => false,
                'message' => 'El archivo supera el tamaño máximo permitido de 5 MB.',
                'data' => [
                    'tamano' => $archivo['size']
                ]
            ]);

            exit;
        }

        // =========================
        // OBTENER EXTENSIÓN
        // =========================
        $servicio = new DocumentosService();

        $extension = $servicio->obtenerExtensionPorMime(
            $mimeReal
        );

        if (!$extension) {
            echo json_encode([
                'success' => false,
                'message' => 'No se pudo determinar la extensión del archivo.'
            ]);

            exit;
        }

        // =========================
        // CARPETA FÍSICA
        // =========================
        // Se conserva una única carpeta física
        // para no depender de las clasificaciones.
        //
        // La clasificación real se guarda en
        // clasificacion_id.
        // =========================
        $tipo = 'otro';

        // =========================
        // GUARDAR ARCHIVO FÍSICO
        // =========================
        try {

            $resultado = $servicio->guardar(
                $archivo,
                $modulo,
                $registro_id,
                $tipo,
                $extension
            );

        } catch (Throwable $e) {

            echo json_encode([
                'success' => false,
                'message' => $e->getMessage()
            ]);

            exit;
        }

        // =========================
        // GUARDAR EN BASE DE DATOS
        // =========================
        try {

            $subidoPor = isset($_SESSION['usuario_id'])
                ? (int) $_SESSION['usuario_id']
                : null;

            $documentoId = $modelo->guardar(
                $modulo,
                $registro_id,
                $clasificacion_id,
                $tipo,
                $archivo['name'],
                $resultado['nombre_archivo'],
                $resultado['ruta'],
                $extension,
                $mimeReal,
                (int) $archivo['size'],
                $subidoPor
            );

        } catch (Throwable $e) {

            // =========================
            // ELIMINAR ARCHIVO SI FALLA BD
            // =========================
            if (
                isset($resultado['ruta_fisica']) &&
                is_file($resultado['ruta_fisica'])
            ) {
                unlink($resultado['ruta_fisica']);
            }

            echo json_encode([
                'success' => false,
                'message' => 'No se pudo registrar el documento.',
                'error' => $e->getMessage()
            ]);

            exit;
        }

        // =========================
        // RESPUESTA
        // =========================
        echo json_encode([
            'success' => true,
            'message' => 'Documento guardado correctamente',
            'data' => [
                'id' => $documentoId,
                'nombre' => $archivo['name'],
                'mime' => $mimeReal,
                'extension' => $extension,
                'tamano' => $archivo['size'],
                'tipo' => $tipo,
                'clasificacion_id' => $clasificacion_id,
                'clasificacion' => $clasificacion['nombre'],
                'clasificacion_slug' => $clasificacion['slug'],
                'modulo' => $modulo,
                'registro_id' => $registro_id,
                'nombre_archivo' => $resultado['nombre_archivo'],
                'ruta' => $resultado['ruta']
            ]
        ]);

        

        exit;
    }

    // =========================
    // ELIMINAR DOCUMENTO
    // BORRADO PERMANENTE
    // =========================
    public function eliminarDocumento()
    {
        header('Content-Type: application/json; charset=utf-8');

        // =========================
        // AUTORIZACIÓN
        // =========================
        if (!$this->permitido) {
            http_response_code(403);

            echo json_encode([
                'success' => false,
                'message' => 'No autorizado.'
            ]);

            exit;
        }

        // =========================
        // VALIDAR MÉTODO
        // =========================
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            http_response_code(405);

            echo json_encode([
                'success' => false,
                'message' => 'Método no permitido.'
            ]);

            exit;
        }

        // =========================
        // OBTENER ID
        // =========================
        $documentoId = (int) ($_POST['id'] ?? 0);

        if ($documentoId <= 0) {
            http_response_code(400);

            echo json_encode([
                'success' => false,
                'message' => 'Documento inválido.'
            ]);

            exit;
        }

        $modelo = new Documentos();
        $servicio = new DocumentosService();

        // =========================
        // BUSCAR DOCUMENTO
        // =========================
        $documento = $modelo->obtenerPorId($documentoId);

        if (!$documento) {
            http_response_code(404);

            echo json_encode([
                'success' => false,
                'message' => 'El documento no existe.'
            ]);

            exit;
        }

        try {

            // =========================
            // ELIMINAR ARCHIVO FÍSICO
            // =========================
            $servicio->eliminarArchivo($documento);

            // =========================
            // ELIMINAR REGISTRO BD
            // =========================
            $eliminado = $modelo->eliminar($documentoId);

            if (!$eliminado) {
                throw new RuntimeException(
                    'No se pudo eliminar el registro del documento.'
                );
            }

            // =========================
            // RESPUESTA
            // =========================
            echo json_encode([
                'success' => true,
                'message' => 'Documento eliminado permanentemente.',
                'data' => [
                    'id' => $documentoId
                ]
            ]);

        } catch (Throwable $e) {

            http_response_code(500);

            echo json_encode([
                'success' => false,
                'message' => 'No fue posible eliminar el documento.',
                'error' => $e->getMessage()
            ]);
        }

        exit;
    }

}