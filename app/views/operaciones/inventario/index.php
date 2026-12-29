
<?php
$inventario = $inventario ?? [];
$totalProductos = count($inventario);
$totalUnidades = array_sum(
    array_column($inventario, 'cantidad')
);
$productosAgotados = count(
    array_filter($inventario, function ($producto) {
        return (float) $producto['cantidad'] <= 0;
    })
);
?>

<main class="app-main">
    <div class="app-content">
        <div class="container-fluid py-3">
            <!-- =====================================
                 ENCABEZADO
            ====================================== -->
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h3 class="fw-bold mb-1">
                        <i class="bi bi-box-seam text-primary me-2"></i>
                        Inventario
                    </h3>
                    <p class="text-muted mb-0">
                        Administración y consulta de productos registrados.
                    </p>
                </div>
                <button
                    type="button"
                    class="btn btn-primary px-4"
                    onclick="abrirModalProducto()">
                    <i class="bi bi-plus-lg me-2"></i>
                    Nuevo producto
                </button>
            </div>
            <!-- =====================================
                 INDICADORES
            ====================================== -->
            <div class="row g-3 mb-4">
                <div class="col-12 col-md-4">
                    <div class="card inventario-stat border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <p class="text-muted small mb-1">
                                        Productos registrados
                                    </p>

                                    <h3 class="fw-bold mb-0">
                                        <?= $totalProductos ?>
                                    </h3>
                                </div>
                                <div class="stat-icon bg-primary-subtle text-primary">
                                    <i class="bi bi-boxes"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-12 col-md-4">
                    <div class="card inventario-stat border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <p class="text-muted small mb-1">
                                        Unidades disponibles
                                    </p>
                                    <h3 class="fw-bold mb-0">
                                        <?= number_format((float) $totalUnidades, 2) ?>
                                    </h3>
                                </div>
                                <div class="stat-icon bg-success-subtle text-success">
                                    <i class="bi bi-archive"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>


                <div class="col-12 col-md-4">
                    <div class="card inventario-stat border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center">
                                <div>
                                    <p class="text-muted small mb-1">
                                        Productos agotados
                                    </p>
                                    <h3 class="fw-bold mb-0">
                                        <?= $productosAgotados ?>
                                    </h3>
                                </div>
                                <div class="stat-icon bg-danger-subtle text-danger">
                                    <i class="bi bi-exclamation-circle"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            <!-- =====================================
                 TABLA DE PRODUCTOS
            ====================================== -->

            <div class="card border-0 shadow-sm inventario-container">
                <div class="card-header bg-white border-0 pt-4 px-4">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
                        <div>
                            <h5 class="fw-bold mb-1">
                                Productos
                            </h5>
                            <p class="text-muted small mb-0">
                                Consulta los productos que pertenecen a tu inventario.
                            </p>
                        </div>
                        <div class="inventario-buscador">
                            <i class="bi bi-search"></i>
                            <input
                                type="text"
                                id="buscarProducto"
                                class="form-control"
                                placeholder="Buscar producto...">
                        </div>
                    </div>
                </div>
                <div class="card-body px-4">
                    <div class="table-responsive">
                        <table class="table align-middle inventario-table">
                            <thead>
                                <tr>
                                    <th>PRODUCTO</th>
                                    <th>EXISTENCIA</th>
                                    <th>ESTADO</th>
                                    <th>FECHA DE REGISTRO</th>
                                    <th class="text-end">ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody id="tablaInventario">
                                <?php if (!empty($inventario)): ?>
                                    <?php foreach ($inventario as $producto): ?>
                                        <?php
                                        $cantidad = (float) $producto['cantidad'];
                                        if ($cantidad <= 0) {
                                            $estado = 'Agotado';
                                            $claseEstado = 'danger';
                                            $iconoEstado = 'bi-x-circle';
                                        } else {
                                            $estado = 'Disponible';
                                            $claseEstado = 'success';
                                            $iconoEstado = 'bi-check-circle';
                                        }
                                        ?>
                                        <tr
                                            class="fila-producto"
                                            data-nombre="<?= htmlspecialchars($producto['nombre_producto'], ENT_QUOTES, 'UTF-8') ?>">
                                            <td>
                                                <div class="d-flex align-items-center gap-3">
                                                    <div class="producto-icono">
                                                        <i class="bi bi-box"></i>
                                                    </div>
                                                    <div>
                                                        <div class="fw-semibold nombre-producto">
                                                            <?= htmlspecialchars($producto['nombre_producto'], ENT_QUOTES, 'UTF-8') ?>
                                                        </div>
                                                        <small class="text-muted">
                                                            ID #<?= (int) $producto['id'] ?>
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span class="fw-bold">
                                                    <?= number_format($cantidad, 2) ?>
                                                </span>
                                            </td>
                                            <td>
                                                <span class="badge rounded-pill bg-<?= $claseEstado ?>-subtle text-<?= $claseEstado ?> px-3 py-2">
                                                    <i class="bi <?= $iconoEstado ?> me-1"></i>
                                                    <?= $estado ?>
                                                </span>
                                            </td>
                                            <td>
                                                <span class="text-muted small">
                                                    <?= date('d/m/Y', strtotime($producto['fecha_creacion'])) ?>
                                                </span>
                                            </td>
                                            <td class="text-end">
                                                <button
                                                    type="button"
                                                    class="btn btn-light btn-sm"
                                                    title="Editar producto"
                                                    onclick="editarProducto(
                                                        <?= (int) $producto['id'] ?>,
                                                        <?= htmlspecialchars(json_encode($producto['nombre_producto']), ENT_QUOTES, 'UTF-8') ?>,
                                                        <?= htmlspecialchars(json_encode($producto['cantidad']), ENT_QUOTES, 'UTF-8') ?>
                                                    )">
                                                    <i class="bi bi-pencil-square"></i>
                                                </button>
                                                <form
                                                    action="<?= BASE_URL ?>inventario/eliminar"
                                                    method="POST"
                                                    class="d-inline"
                                                    onsubmit="return confirm('¿Estás seguro de eliminar este producto?');">
                                                    <input
                                                        type="hidden"
                                                        name="id"
                                                        value="<?= (int) $producto['id'] ?>">
                                                    <button
                                                        type="submit"
                                                        class="btn btn-light btn-sm text-danger"
                                                        title="Eliminar producto">
                                                        <i class="bi bi-trash"></i>
                                                    </button>
                                                </form>
                                            </td>
                                        </tr>
                                    <?php endforeach; ?>
                                <?php else: ?>
                                    <tr id="filaVacia">
                                        <td colspan="5" class="text-center py-5">
                                            <div class="empty-inventario">
                                                <i class="bi bi-box-seam"></i>
                                                <h6 class="fw-semibold mt-3">
                                                    Tu inventario está vacío
                                                </h6>
                                                <p class="text-muted small mb-0">
                                                    Registra tu primer producto para comenzar.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                <?php endif; ?>
                                <tr id="sinResultados" style="display:none;">
                                    <td colspan="5" class="text-center py-4 text-muted">
                                        No se encontraron productos.
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    </div>
</main>


<!-- =====================================
     MODAL REGISTRAR / EDITAR PRODUCTO
====================================== -->
<div class="modal fade" id="modalProducto" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <form id="formProducto" action="<?= BASE_URL ?>inventario/guardar" method="POST">
                <div class="modal-header border-0 px-4 pt-4">
                    <div>
                        <h5 class="modal-title fw-bold" id="tituloModalProducto">
                            Nuevo producto
                        </h5>
                        <p class="text-muted small mb-0">
                            Completa la información del producto.
                        </p>
                    </div>
                    <button
                        type="button"
                        class="btn-close"
                        data-bs-dismiss="modal">
                    </button>
                </div>
                <div class="modal-body px-4">
                    <input
                        type="hidden"
                        name="id"
                        id="productoId">
                    <div class="mb-3">
                        <label class="form-label fw-semibold">
                            Nombre del producto
                        </label>
                        <input
                            type="text"
                            class="form-control"
                            name="nombre_producto"
                            id="nombreProducto"
                            maxlength="150"
                            placeholder="Ej. Teclado inalámbrico"
                            required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label fw-semibold">
                            Cantidad
                        </label>
                        <input
                            type="number"
                            class="form-control"
                            name="cantidad"
                            id="cantidadProducto"
                            min="0"
                            step="0.01"
                            placeholder="0.00"
                            required>
                    </div>
                </div>
                <div class="modal-footer border-0 px-4 pb-4">
                    <button
                        type="button"
                        class="btn btn-light"
                        data-bs-dismiss="modal">
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        class="btn btn-primary px-4"
                        id="btnGuardarProducto">
                        <i class="bi bi-check-lg me-1"></i>
                        Guardar producto
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>


<!-- =====================================
     ESTILOS
====================================== -->

<style>
.inventario-stat {
    border-radius: 14px;
    transition: transform .2s ease;
}

.inventario-stat:hover {
    transform: translateY(-3px);
}

.stat-icon {
    width: 52px;
    height: 52px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 23px;
}

.inventario-container {
    border-radius: 14px;
}

.inventario-buscador {
    position: relative;
    width: 280px;
    max-width: 100%;
}

.inventario-buscador i {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    color: #8993a4;
}

.inventario-buscador input {
    padding-left: 38px;
    border-radius: 9px;
    background-color: #f8f9fc;
    border: 1px solid #e9edf3;
}

.inventario-table thead th {
    font-size: 11px;
    color: #8993a4;
    font-weight: 700;
    letter-spacing: .5px;
    border-bottom: 1px solid #edf0f4;
    padding: 16px 12px;
    white-space: nowrap;
}

.inventario-table tbody td {
    padding: 15px 12px;
    border-bottom: 1px solid #f0f2f5;
}

.inventario-table tbody tr:last-child td {
    border-bottom: 0;
}

.producto-icono {
    width: 43px;
    height: 43px;
    background: #eef4ff;
    color: #0d6efd;
    border-radius: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;
}

.nombre-producto {
    color: #344054;
}

.empty-inventario {
    color: #9aa4b2;
}

.empty-inventario > i {
    font-size: 48px;
}

#modalProducto .modal-content {
    border-radius: 16px;
}

#modalProducto .form-control {
    padding: 11px 13px;
    border-radius: 9px;
}

@media (max-width: 576px) {

    .inventario-buscador {
        width: 100%;
    }

}

</style>


<!-- =====================================
     JAVASCRIPT
====================================== -->

<script>
    document.addEventListener('DOMContentLoaded', function () {
        const modalElemento = document.getElementById('modalProducto');
        const modalProducto = new bootstrap.Modal(modalElemento);
        const formProducto = document.getElementById('formProducto');
        const buscarProducto = document.getElementById('buscarProducto');
        // =====================================
        // ABRIR MODAL PARA NUEVO PRODUCTO
        // =====================================
        window.abrirModalProducto = function () {
            formProducto.reset();
            formProducto.action = '<?= BASE_URL ?>inventario/guardar';
            document.getElementById('productoId').value = '';
            document.getElementById('tituloModalProducto').textContent =
                'Nuevo producto';
            document.getElementById('btnGuardarProducto').innerHTML =
                '<i class="bi bi-check-lg me-1"></i> Guardar producto';
            modalProducto.show();
        };
        // =====================================
        // EDITAR PRODUCTO
        // =====================================
        window.editarProducto = function (id, nombre, cantidad) {
            formProducto.reset();
            formProducto.action = '<?= BASE_URL ?>inventario/actualizar';
            document.getElementById('productoId').value = id;
            document.getElementById('nombreProducto').value = nombre;
            document.getElementById('cantidadProducto').value = cantidad;
            document.getElementById('tituloModalProducto').textContent ='Editar producto';
            document.getElementById('btnGuardarProducto').innerHTML =
                '<i class="bi bi-check-lg me-1"></i> Actualizar producto';
            modalProducto.show();
        };
        // =====================================
        // BUSCADOR EN TIEMPO REAL
        // =====================================
        buscarProducto.addEventListener('input', function () {
            const busqueda = this.value.toLowerCase().trim();
            const filas = document.querySelectorAll('.fila-producto');
            let encontrados = 0;
            filas.forEach(function (fila) {
                const nombre = fila.dataset.nombre.toLowerCase();
                const coincide = nombre.includes(busqueda);
                fila.style.display = coincide ? '' : 'none';
                if (coincide) {
                    encontrados++;
                }
            });
            const sinResultados = document.getElementById('sinResultados');
            if (sinResultados) {
                sinResultados.style.display =
                    encontrados === 0 ? '' : 'none';
            }
        });
    });
</script>
