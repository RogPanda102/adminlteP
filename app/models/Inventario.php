
<?php

require_once __DIR__ . '/../config/database.php';

class Inventario
{
    private $db;

    public function __construct()
    {
        $this->db = Database::connect();
    }

    // =========================
    // Obtener inventario por usuario
    // =========================
    public function obtenerPorUsuario($usuarioId)
    {
        $sql = "
            SELECT *
            FROM inventario
            WHERE id_usuario = :id_usuario
            ORDER BY nombre_producto ASC
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':id_usuario' => $usuarioId
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Buscar producto por ID y usuario
    // =========================
    public function buscarPorId($id, $usuarioId)
    {
        $sql = "
            SELECT *
            FROM inventario
            WHERE id = :id
            AND id_usuario = :id_usuario
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':id' => $id,
            ':id_usuario' => $usuarioId
        ]);

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // =========================
    // Registrar producto
    // =========================
    public function guardar($datos)
    {
        $sql = "
            INSERT INTO inventario (
                nombre_producto,
                cantidad,
                id_usuario,
                registrado_por
            )
            VALUES (
                :nombre_producto,
                :cantidad,
                :id_usuario,
                :registrado_por
            )
        ";

        $stmt = $this->db->prepare($sql);

        $ok = $stmt->execute([
            ':nombre_producto' => $datos['nombre_producto'],
            ':cantidad' => $datos['cantidad'],
            ':id_usuario' => $datos['id_usuario'],
            ':registrado_por' => $datos['registrado_por']
        ]);

        if (!$ok) {
            return false;
        }

        return (int) $this->db->lastInsertId();
    }

    // =========================
    // Actualizar producto
    // =========================
    public function actualizar($datos)
    {
        $sql = "
            UPDATE inventario
            SET
                nombre_producto = :nombre_producto,
                cantidad = :cantidad,
                actualizado_por = :actualizado_por
            WHERE id = :id
            AND id_usuario = :id_usuario
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':nombre_producto' => $datos['nombre_producto'],
            ':cantidad' => $datos['cantidad'],
            ':actualizado_por' => $datos['actualizado_por'],
            ':id' => $datos['id'],
            ':id_usuario' => $datos['id_usuario']
        ]);
    }

    // =========================
    // Eliminar producto físicamente
    // =========================
    public function eliminar($id, $usuarioId)
    {
        $sql = "
            DELETE FROM inventario
            WHERE id = :id
            AND id_usuario = :id_usuario
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':id' => $id,
            ':id_usuario' => $usuarioId
        ]);
    }
}
