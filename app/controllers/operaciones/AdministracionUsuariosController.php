
<?php

require_once __DIR__ . '/../BaseController.php';
require_once __DIR__ . '/../../models/AdministracionUsuarios.php';

class AdministracionUsuariosController extends BaseController
{
    protected $permitido = false;

    // =========================
    // Constructor
    // =========================
    public function __construct()
    {
        if (
            isset($_SESSION['logueado']) &&
            comprobar_acceso(TAREA_USUARIOS)
        ) {
            $this->permitido = true;
        }
    }

    // =========================
    // Datos plantilla
    // =========================
    private function cargar_datos($pagina)
    {
        $datos = [];

        // Usuario
        $datos['nombre_usuario'] = $_SESSION['usuario_nombre'];
        $datos['foto_usuario'] = BASE_URL . 'assets/upload/usuarios/' . $_SESSION['foto_usuario'];

        // Página
        $datos['nombre_pagina'] = $pagina;
        $datos['tarea'] = 'Administración de usuarios';

        // =========================
        // Breadcrumb
        // =========================

        $breadcrumb = [];

        // Panel principal
        if ($pagina === 'Administración de usuarios') {

            $breadcrumb[] = [
                'tarea' => 'Administración de usuarios',
                'href' => '#'
            ];

        }

        // Registro de usuarios
        elseif ($pagina === 'Usuarios registrados') {

            $breadcrumb[] = [
                'tarea' => 'Administración de usuarios',
                'href' => BASE_URL . 'administracion/usuarios'
            ];

            $breadcrumb[] = [
                'tarea' => 'Usuarios registrados',
                'href' => '#'
            ];

        }

        // Historial general o individual
        elseif ($pagina === 'Historial de actividad') {

            $breadcrumb[] = [
                'tarea' => 'Administración de usuarios',
                'href' => BASE_URL . 'administracion/usuarios'
            ];

            $breadcrumb[] = [
                'tarea' => 'Historial de actividad',
                'href' => '#'
            ];

        }

        $datos['breadcrumb'] = breadcrumb(
            $datos['tarea'],
            $breadcrumb
        );

        return $datos;
    }

    // =========================
    // Validar acceso
    // =========================
    private function validar_acceso()
    {
        if (!$this->permitido) {

            if (!isset($_SESSION['logueado'])) {
                redirect('login');
            }

            http_response_code(403);

            exit('No tienes permisos para acceder a esta sección.');

        }
    }

    // =========================
    // Pantalla principal
    // =========================
    public function index()
    {
        $this->validar_acceso();

        $datos = $this->cargar_datos(
            'Administración de usuarios'
        );

        $this->render(
            'operaciones/administracion_usuarios/index',
            $datos
        );
    }

    // =========================
    // Registro de usuarios
    // =========================
    public function registro()
    {
        $this->validar_acceso();

        $modelo = new AdministracionUsuarios();

        $datos = $this->cargar_datos(
            'Usuarios registrados'
        );

        $datos['usuarios'] = $modelo->obtenerUsuarios();
        $datos['roles'] = $modelo->obtenerRoles();

        $this->render(
            'operaciones/administracion_usuarios/registro',
            $datos
        );
    }

    // =========================
    // Cambiar rol de usuario AJAX
    // =========================
    public function cambiarRol()
    {
        header('Content-Type: application/json; charset=utf-8');

        // Respuesta JSON para errores de autorización.
        if (!$this->permitido || !isset($_SESSION['logueado'])) {

            http_response_code(403);

            echo json_encode([
                'ok' => false,
                'mensaje' => 'No tienes permisos para realizar esta operación.'
            ]);

            exit;
        }

        // Verificar que exista el ID del administrador.
        $administradorId = (int) ($_SESSION['usuario_id'] ?? 0);

        if ($administradorId <= 0) {

            http_response_code(401);

            echo json_encode([
                'ok' => false,
                'mensaje' => 'No se pudo identificar al usuario de la sesión.'
            ]);

            exit;
        }

        // Recibir datos JSON.
        $datos = json_decode(
            file_get_contents('php://input'),
            true
        );

        if (!is_array($datos)) {

            http_response_code(400);

            echo json_encode([
                'ok' => false,
                'mensaje' => 'La solicitud no contiene datos válidos.'
            ]);

            exit;
        }

        // Validar identificadores.
        $usuarioId = filter_var(
            $datos['usuario_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        $nuevoRolId = filter_var(
            $datos['rol_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        if (
            !$usuarioId ||
            !$nuevoRolId ||
            $usuarioId <= 0 ||
            $nuevoRolId <= 0
        ) {

            http_response_code(400);

            echo json_encode([
                'ok' => false,
                'mensaje' => 'El usuario o el rol seleccionado no son válidos.'
            ]);

            exit;
        }

        // Ejecutar cambio mediante el modelo.
        $modelo = new AdministracionUsuarios();

        $resultado = $modelo->cambiarRol(
            $usuarioId,
            $nuevoRolId,
            $administradorId
        );

        if (!$resultado['ok']) {
            http_response_code(400);
        }

        echo json_encode(
            $resultado,
            JSON_UNESCAPED_UNICODE
        );

        exit;
    }

    // =========================
    // Historial general y por usuario
    // =========================
    public function historial($id = null)
    {
        $this->validar_acceso();

        $modelo = new AdministracionUsuarios();

        // Identificar si se consulta un usuario específico
        if ($id !== null) {

            $id = (int) $id;

            if ($id <= 0) {
                http_response_code(400);
                exit('Identificador de usuario no válido.');
            }

        }

        $datos = $this->cargar_datos(
            'Historial de actividad'
        );

        // Usuario seleccionado (o null para historial general)
        $datos['usuario_id'] = $id;

        // Obtener movimientos
        $datos['historial'] = $modelo->obtenerHistorial($id);

        // Obtener usuarios para filtros posteriores
        $datos['usuarios'] = $modelo->obtenerUsuarios();

        $this->render(
            'operaciones/administracion_usuarios/historial',
            $datos
        );
    }
}
