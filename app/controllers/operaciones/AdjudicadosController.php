<?php

require_once APP_PATH . '/controllers/BaseController.php';
require_once __DIR__ . '/../../models/Adjudicados.php';

class AdjudicadosController extends BaseController
{
    protected $permitido = true;
    // =========================
    // Constructor
    // =========================
    public function __construct()
    {
        parent::__construct();

        if (!isset($_SESSION['logueado'])) {
            $this->permitido = false;
        }
    }

    // =========================
    // Datos plantilla
    // =========================
    private function cargar_datos()
    {
        $datos = array();
        // =========================
        // USUARIO
        // =========================
        $datos['nombre_usuario'] = $_SESSION['usuario_nombre'];
        $datos['foto_usuario'] = BASE_URL . 'assets/upload/usuarios/' . $_SESSION['foto_usuario'];
        // =========================
        // MODULO
        // =========================
        $datos['nombre_pagina'] = 'Adjudicados 2026';
        $datos['tarea'] = 'Adjudicados';
        // =========================
        // BREADCRUMB
        // =========================
        $breadcrumb = array(
            array(
                'tarea' => 'Adjudicados',
                'href'  => '#'
            ),
            array(
                'tarea' => '2026',
                'href'  => '#'
            )
        );
        $datos['breadcrumb'] = breadcrumb($datos['tarea'], $breadcrumb);
        return $datos;
    }

    // =========================
    // Vista dinámica por año
    // =========================
    public function adjudicados($anio)
    {
        if (!$this->permitido) {
            header('Location: ' . BASE_URL . 'login');
            exit;
        }

        $anio = (int) $anio;

        if ($anio < 2000 || $anio > 2100) {
            header('Location: ' . BASE_URL . 'adjudicados/' . date('Y'));
            exit;
        }

        $modelo = new Adjudicados();

        $datos = $this->cargar_datos();

        $datos['anio'] = $anio;
        $datos['nombre_pagina'] = 'Adjudicados ' . $anio;

        $breadcrumb = [
            [
                'tarea' => 'Adjudicados',
                'href' => '#'
            ],
            [
                'tarea' => (string) $anio,
                'href' => '#'
            ]
        ];

        $datos['breadcrumb'] = breadcrumb(
            $datos['tarea'],
            $breadcrumb
        );

        $datos['adjudicados'] =
            $modelo->obtenerPorAnio($anio);

        $this->render(
            'operaciones/adjudicados/index',
            $datos
        );
    }
    // =========================
    // CREAR FORMULARIO
    // =========================

    public function nueva()
    {
        // DATOS GENERALES
        $datos = $this->cargar_datos();

        $datos['nombre_pagina'] = 'Adjudicados';

        $breadcrumb = [
            [
                'tarea' => 'Adjudicados',
                'href' => '#'
            ],
            [
                'tarea' => 'Agregar Nuevo',
                'href' => '#'
            ]
        ];

        $datos['breadcrumb'] = breadcrumb(
            $datos['tarea'],
            $breadcrumb
        );

        $this->render(
            'operaciones/adjudicados/nueva',
            $datos
        );
    }

    // =========================
    // Buscar catálogo AJAX
    // =========================
    public function buscarCatalogoAjax()
    {
        if (!$this->permitido) {

            http_response_code(403);

            echo json_encode([]);

            exit;
        }

        $campo = $_GET['campo'] ?? '';
        $texto = trim($_GET['q'] ?? '');

        if (strlen($texto) < 2) {

            echo json_encode([]);

            exit;
        }

        $modelo = new Adjudicados();

        $resultado = $modelo->buscarCatalogo(
            $campo,
            $texto
        );

        header('Content-Type: application/json');

        echo json_encode($resultado);

        exit;
    }

    // =========================
    // Guardar adjudicación
    // =========================
    public function guardar()
    {
        if (!$this->permitido) {
            redirect('login');
        }
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            redirect('adjudicados/2026');
        }
        $modelo = new Adjudicados();
        $datos = [
            'req' => limpiarTexto(
                $_POST['req'] ?? ''
            ),
            'folio' => limpiarTexto(
                $_POST['folio'] ?? ''
            ),
            'elaboro' => limpiarTextoMayusculas(
                $_POST['elaboro'] ?? ''
            ),
            'partida' => limpiarTextoMayusculas(
                $_POST['partida'] ?? ''
            ),
            'analista_id' => !empty($_POST['analista_id'])
                ? (int) $_POST['analista_id']
                : null,
            'fecha_elaboracion' =>
            !empty($_POST['fecha_elaboracion'])
            ? $_POST['fecha_elaboracion']
            : null,

            'fecha_inicio_entrega' =>
            !empty($_POST['fecha_inicio_entrega'])
            ? $_POST['fecha_inicio_entrega']
            : null,

            'fecha_fin_entrega' =>
            !empty($_POST['fecha_fin_entrega'])
            ? $_POST['fecha_fin_entrega']
            : null,

            'total' =>
            !empty($_POST['total'])
            ? $_POST['total']
            : 0,

            'dia_pago' =>
            !empty($_POST['dia_pago'])
            ? $_POST['dia_pago']
            : null,

            'pago' =>
            $_POST['pago'] ?? 'pendiente',

            'dependencia_id' =>
            !empty($_POST['dependencia_id'])
            ? (int) $_POST['dependencia_id']
            : null,

            'cotizacion_id' => !empty($_POST['cotizacion_id'])
            ? (int) $_POST['cotizacion_id']
            : null,
            
            'anio' =>
            $_POST['anio'] ?? date('Y'),
            'creado_por' =>
            $_SESSION['usuario_id']
        ];
        
        // ========================================
        // VALIDAR COTIZACIÓN ENVIADA
        // ========================================

        if (
            empty($datos['cotizacion_id']) ||
            !$modelo->cotizacionEnviadaExiste($datos['cotizacion_id'])
        ) {
            mensaje(
                'No se puede registrar la adjudicación. Debe seleccionar una cotización con estatus enviado.',
                ALERT_DANGER,
                4000
            );

            redirect('adjudicados/' . $datos['anio']);
            exit;
        }

        // ========================================
        // GUARDAR ADJUDICACIÓN
        // ========================================

        $adjudicadoId = $modelo->guardar($datos);

        if ($adjudicadoId) {

            notificarExito(
                null,
                'Adjudicación registrada',
                'Se registró la adjudicación con folio "' . $datos['folio'] . '".',
                '/adjudicados/' . $datos['anio'],
                'adjudicados',
                $adjudicadoId,
                'creado'
            );

            mensaje(
                'Adjudicación registrada correctamente',
                ALERT_SUCCESS,
                3000
            );

        } else {

            mensaje(
                'No fue posible registrar la adjudicación',
                ALERT_DANGER,
                3000
            );

        }

        redirect(
            'adjudicados/' . $datos['anio']
        );
    }

    public function update()
    {
        header('Content-Type: application/json');

        $input = json_decode(
            file_get_contents('php://input'),
            true
        );

        if (!$input) {

            echo json_encode([
                'success' => false,
                'message' => 'Datos inválidos'
            ]);

            return;
        }

        $modelo = new Adjudicados();

        $datos = [

            'id' => $input['id'],

            'req' => limpiarTexto($input['req']),

            'folio' => limpiarTexto($input['folio']),

            'elaboro' => limpiarTextoMayusculas($input['elaboro']),

            'partida' => limpiarTextoMayusculas($input['partida']),

            'analista_id' => !empty($input['analista_id'])
                ? (int)$input['analista_id']
                : null,

            'fecha_elaboracion' =>
                !empty($input['fecha_elaboracion'])
                ? $input['fecha_elaboracion']
                : null,

            'fecha_inicio_entrega' =>
                !empty($input['fecha_inicio_entrega'])
                ? $input['fecha_inicio_entrega']
                : null,

            'fecha_fin_entrega' =>
                !empty($input['fecha_fin_entrega'])
                ? $input['fecha_fin_entrega']
                : null,

            'total' =>
                !empty($input['total'])
                ? $input['total']
                : 0,

            'dia_pago' =>
                !empty($input['dia_pago'])
                ? $input['dia_pago']
                : null,

            'pago' => $input['pago'],

            'dependencia_id' => !empty($input['dependencia_id'])
                ? (int)$input['dependencia_id']
                : null,

            'cotizacion_id' => !empty($input['cotizacion_id'])
                ? (int)$input['cotizacion_id']
                : null,

            'anio' => date('Y'),

            'actualizado_por' => $_SESSION['usuario_id']

        ];

        // ========================================
        // VALIDAR COTIZACIÓN ENVIADA
        // ========================================

        if (
            empty($datos['cotizacion_id']) ||
            !$modelo->cotizacionEnviadaExiste($datos['cotizacion_id'])
        ) {
            echo json_encode([
                'success' => false,
                'message' => 'Debe seleccionar una cotización con estatus enviado.'
            ]);

            return;
        }

        // =========================
        // HISTORIAL
        // =========================

        $antes = $modelo->buscarPorId(
            $datos['id']
        );

        $ok = $modelo->actualizar(
            $datos
        );

        if ($ok) {

            $despues = $modelo->buscarPorId(
                $datos['id']
            );

            registrarHistorial(
                'adjudicados',
                $datos['id'],
                'UPDATE',
                $antes,
                $despues
            );

            echo json_encode([

                'success' => true,

                'message' =>
                'Actualizado correctamente'

            ]);

        } else {

            echo json_encode([

                'success' => false,

                'message' =>
                'Error al actualizar'

            ]);
        }
    }
}
