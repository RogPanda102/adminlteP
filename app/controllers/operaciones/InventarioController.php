
<?php

require_once __DIR__ . '/../BaseController.php';
require_once MODELS_PATH . 'Inventario.php';

class InventarioController extends BaseController
{
    protected $permitido = true;

    private $inventario;

    public function __construct()
    {
        parent::__construct();

        $this->inventario = new Inventario();
    }

    // ==========================================
    // VISTA PRINCIPAL DEL INVENTARIO
    // ==========================================
    public function index()
    {
        $this->verificarPermiso(
            TAREA_LOGISTICA,
            'el inventario'
        );

        $datos = [];

        $datos['nombre_usuario'] = $_SESSION['usuario_nombre'];

        $datos['foto_usuario'] =
            BASE_URL . 'assets/upload/usuarios/' . $_SESSION['foto_usuario'];

        $datos['nombre_pagina'] = 'Inventario';
        $datos['tarea'] = 'Inventario';

        $datos['inventario'] = $this->inventario->obtenerPorUsuario(
            $_SESSION['usuario_id']
        );

        $breadcrumb = [
            [
                'tarea' => 'Logística',
                'href' => BASE_URL . 'logistica'
            ],
            [
                'tarea' => 'Inventario',
                'href' => '#'
            ]
        ];

        $datos['breadcrumb'] = breadcrumb(
            $datos['tarea'],
            $breadcrumb
        );

        $this->render(
            'operaciones/inventario/index',
            $datos
        );
    }

    // ==========================================
    // OBTENER PRODUCTO POR ID
    // ==========================================
    public function obtenerProducto($id)
    {
        $this->verificarPermiso(
            TAREA_LOGISTICA,
            'el inventario'
        );

        $producto = $this->inventario->buscarPorId(
            (int) $id,
            $_SESSION['usuario_id']
        );

        header('Content-Type: application/json; charset=utf-8');

        echo json_encode([
            'success' => $producto ? true : false,
            'data' => $producto
        ]);

        exit;
    }

    // ==========================================
    // REGISTRAR PRODUCTO
    // ==========================================
    public function guardar()
    {
        $this->verificarPermiso(
            TAREA_LOGISTICA,
            'el inventario'
        );

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $nombreProducto = trim($_POST['nombre_producto'] ?? '');
        $cantidad = $_POST['cantidad'] ?? '';

        if ($nombreProducto === '' || !is_numeric($cantidad) || (float) $cantidad < 0) {
            $_SESSION['mensaje'] = [
                'tipo' => 'error',
                'mensaje' => 'Verifica los datos del producto.'
            ];

            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $datos = [
            'nombre_producto' => $nombreProducto,
            'cantidad' => $cantidad,
            'id_usuario' => $_SESSION['usuario_id'],
            'registrado_por' => $_SESSION['usuario_id']
        ];

        $resultado = $this->inventario->guardar($datos);

        $_SESSION['mensaje'] = [
            'tipo' => $resultado ? 'success' : 'error',
            'mensaje' => $resultado
                ? 'Producto registrado correctamente.'
                : 'No fue posible registrar el producto.'
        ];

        header('Location: ' . BASE_URL . 'inventario');
        exit;
    }

    // ==========================================
    // ACTUALIZAR PRODUCTO
    // ==========================================
    public function actualizar()
    {
        $this->verificarPermiso(
            TAREA_LOGISTICA,
            'el inventario'
        );

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $id = (int) ($_POST['id'] ?? 0);
        $nombreProducto = trim($_POST['nombre_producto'] ?? '');
        $cantidad = $_POST['cantidad'] ?? '';

        if (
            $id <= 0 ||
            $nombreProducto === '' ||
            !is_numeric($cantidad) ||
            (float) $cantidad < 0
        ) {
            $_SESSION['mensaje'] = [
                'tipo' => 'error',
                'mensaje' => 'Verifica los datos del producto.'
            ];

            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $datos = [
            'id' => $id,
            'nombre_producto' => $nombreProducto,
            'cantidad' => $cantidad,
            'id_usuario' => $_SESSION['usuario_id'],
            'actualizado_por' => $_SESSION['usuario_id']
        ];

        $resultado = $this->inventario->actualizar($datos);

        $_SESSION['mensaje'] = [
            'tipo' => $resultado ? 'success' : 'error',
            'mensaje' => $resultado
                ? 'Producto actualizado correctamente.'
                : 'No fue posible actualizar el producto.'
        ];

        header('Location: ' . BASE_URL . 'inventario');
        exit;
    }

    // ==========================================
    // ELIMINAR PRODUCTO
    // ==========================================
    public function eliminar()
    {
        $this->verificarPermiso(
            TAREA_LOGISTICA,
            'el inventario'
        );

        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $id = (int) ($_POST['id'] ?? 0);

        if ($id <= 0) {
            $_SESSION['mensaje'] = [
                'tipo' => 'error',
                'mensaje' => 'Producto no válido.'
            ];

            header('Location: ' . BASE_URL . 'inventario');
            exit;
        }

        $resultado = $this->inventario->eliminar(
            $id,
            $_SESSION['usuario_id']
        );

        $_SESSION['mensaje'] = [
            'tipo' => $resultado ? 'success' : 'error',
            'mensaje' => $resultado
                ? 'Producto eliminado correctamente.'
                : 'No fue posible eliminar el producto.'
        ];

        header('Location: ' . BASE_URL . 'inventario');
        exit;
    }
}
