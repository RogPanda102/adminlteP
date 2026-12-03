
<?php

require_once __DIR__ . '/../config/database.php';

class AdministracionUsuarios
{
    private $conexion;

    public function __construct()
    {
        $this->conexion = Database::connect();
    }

    // =========================
    // Obtener usuarios registrados
    // =========================
    public function obtenerUsuarios()
    {
        $sql = "SELECT
                    u.id,
                    u.usuario AS nick,

                    CONCAT_WS(
                        ' ',
                        u.nombre,
                        u.apellido_paterno,
                        u.apellido_materno
                    ) AS nombre_completo,

                    u.rol_id,

                    COALESCE(
                        r.nombre,
                        'Sin rol asignado'
                    ) AS rol,

                    u.fecha_creacion AS fecha_registro

                FROM usuarios u

                LEFT JOIN roles r
                    ON r.id = u.rol_id

                WHERE COALESCE(u.eliminado, 0) = 0

                ORDER BY u.id DESC";

        $query = $this->conexion->prepare($sql);

        $query->execute();

        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Obtener roles disponibles
    // =========================
    public function obtenerRoles()
    {
        $sql = "SELECT
                    id,
                    nombre,
                    descripcion

                FROM roles

                WHERE estado = 'activo'

                ORDER BY id ASC";

        $query = $this->conexion->prepare($sql);

        $query->execute();

        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Cambiar rol de usuario
    // =========================
    public function cambiarRol($usuarioId, $nuevoRolId, $administradorId)
    {
        try {

            $this->conexion->beginTransaction();

            // Bloquear el rol Administrador para serializar
            // las operaciones de cambio de rol.
            $sql = "SELECT id
                    FROM roles
                    WHERE nombre = 'Administrador'
                    LIMIT 1
                    FOR UPDATE";

            $query = $this->conexion->prepare($sql);
            $query->execute();

            $rolAdministradorId = (int) $query->fetchColumn();

            if ($rolAdministradorId <= 0) {
                throw new Exception('No se encontró el rol Administrador.');
            }

            // =============================================
            // Validar que quien realiza el cambio siga
            // siendo un administrador activo
            // =============================================

            $sql = "SELECT id
                    FROM usuarios
                    WHERE id = :administrador_id
                    AND rol_id = :rol_admin
                    AND COALESCE(eliminado, 0) = 0
                    FOR UPDATE";

            $query = $this->conexion->prepare($sql);

            $query->execute([
                ':administrador_id' => $administradorId,
                ':rol_admin' => $rolAdministradorId
            ]);

            $administradorValido = $query->fetchColumn();

            if (!$administradorValido) {
                throw new Exception(
                    'No tienes permisos para realizar este cambio.'
                );
            }

            // =============================================
            // 1. Obtener usuario y bloquear su registro
            // =============================================

            $sql = "SELECT
                        u.id,
                        u.usuario,
                        u.rol_id,
                        r.nombre AS rol

                    FROM usuarios u

                    LEFT JOIN roles r
                        ON r.id = u.rol_id

                    WHERE u.id = :usuario_id
                    AND COALESCE(u.eliminado, 0) = 0

                    FOR UPDATE";

            $query = $this->conexion->prepare($sql);

            $query->execute([
                ':usuario_id' => $usuarioId
            ]);

            $usuario = $query->fetch(PDO::FETCH_ASSOC);

            if (!$usuario) {
                throw new Exception('El usuario no existe.');
            }

            // =============================================
            // 2. Impedir cambiar el propio rol
            // =============================================

            if ((int) $usuarioId === (int) $administradorId) {
                throw new Exception(
                    'No puedes modificar tu propio rol.'
                );
            }

            // =============================================
            // 3. Comprobar que el rol nuevo esté activo
            // =============================================

            $sql = "SELECT id, nombre
                    FROM roles
                    WHERE id = :rol_id
                    AND estado = 'activo'";

            $query = $this->conexion->prepare($sql);

            $query->execute([
                ':rol_id' => $nuevoRolId
            ]);

            $nuevoRol = $query->fetch(PDO::FETCH_ASSOC);

            if (!$nuevoRol) {
                throw new Exception(
                    'El rol seleccionado no existe o está inactivo.'
                );
            }

            // =============================================
            // 4. Comprobar si realmente existe un cambio
            // =============================================

            if ((int) $usuario['rol_id'] === (int) $nuevoRolId) {
                throw new Exception(
                    'El usuario ya tiene asignado ese rol.'
                );
            }

            // Impedir quitar el rol al último administrador activo.
            if (
                (int) $usuario['rol_id'] === $rolAdministradorId &&
                (int) $nuevoRolId !== $rolAdministradorId
            ) {

                $sql = "SELECT id
                        FROM usuarios
                        WHERE rol_id = :rol_admin
                        AND COALESCE(eliminado, 0) = 0
                        ORDER BY id
                        FOR UPDATE";

                $query = $this->conexion->prepare($sql);
                $query->execute([
                    ':rol_admin' => $rolAdministradorId
                ]);

                $administradores = $query->fetchAll(PDO::FETCH_COLUMN);

                if (count($administradores) <= 1) {
                    throw new Exception(
                        'No puedes quitar el rol al último administrador activo.'
                    );
                }
            }

            // =============================================
            // 5. Actualizar rol
            // =============================================

            $sql = "UPDATE usuarios
                    SET rol_id = :rol_id
                    WHERE id = :usuario_id";

            $query = $this->conexion->prepare($sql);

            $query->execute([
                ':rol_id' => $nuevoRolId,
                ':usuario_id' => $usuarioId
            ]);

            // =============================================
            // 6. Preparar información del historial
            // =============================================

            $datosAnteriores = [
                'id' => (int) $usuario['id'],
                'rol_id' => (int) $usuario['rol_id'],
                'rol' => $usuario['rol']
            ];

            $datosNuevos = [
                'id' => (int) $usuario['id'],
                'rol_id' => (int) $nuevoRol['id'],
                'rol' => $nuevoRol['nombre']
            ];

            // =============================================
            // 7. Registrar historial
            // =============================================

            $sql = "INSERT INTO historial (
                        modulo,
                        registro_id,
                        accion,
                        descripcion,
                        datos_anteriores,
                        datos_nuevos,
                        usuario_id
                    ) VALUES (
                        'usuarios',
                        :registro_id,
                        'UPDATE',
                        :descripcion,
                        :datos_anteriores,
                        :datos_nuevos,
                        :usuario_id
                    )";

            $query = $this->conexion->prepare($sql);

            $query->execute([
                ':registro_id' => $usuarioId,
                ':descripcion' => 'Cambio de rol de usuario',
                ':datos_anteriores' => json_encode(
                    $datosAnteriores,
                    JSON_UNESCAPED_UNICODE
                ),
                ':datos_nuevos' => json_encode(
                    $datosNuevos,
                    JSON_UNESCAPED_UNICODE
                ),
                ':usuario_id' => $administradorId
            ]);

            // =============================================
            // 8. Confirmar transacción
            // =============================================

            $this->conexion->commit();

            return [
                'ok' => true,
                'mensaje' => 'El rol del usuario se actualizó correctamente.'
            ];

        } catch (Exception $e) {

            if ($this->conexion->inTransaction()) {
                $this->conexion->rollBack();
            }

            return [
                'ok' => false,
                'mensaje' => $e->getMessage()
            ];
        }
    }

    // =========================
    // Obtener historial por usuario
    // =========================
    public function obtenerHistorialPorUsuario($usuarioId)
    {
        $sql = "SELECT
                        id,
                        modulo,
                        registro_id,
                        accion,
                        descripcion,
                        datos_anteriores,
                        datos_nuevos,
                        fecha

                    FROM historial

                    WHERE usuario_id = :usuario_id

                    ORDER BY fecha DESC, id DESC";

        $query = $this->conexion->prepare($sql);

        $query->bindValue(
            ':usuario_id',
            (int) $usuarioId,
            PDO::PARAM_INT
        );

        $query->execute();

        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Obtener historial general o por usuario
    // =========================
    public function obtenerHistorial($usuarioId = null)
    {
        $sql = "SELECT
                        h.id,
                        h.usuario_id,
                        h.modulo,
                        h.registro_id,
                        h.accion,
                        h.descripcion,
                        h.datos_anteriores,
                        h.datos_nuevos,
                        h.fecha,

                        u.usuario AS usuario_nick,

                        CONCAT_WS(
                            ' ',
                            u.nombre,
                            u.apellido_paterno,
                            u.apellido_materno
                        ) AS usuario_nombre

                    FROM historial h

                    LEFT JOIN usuarios u
                        ON u.id = h.usuario_id";

        if ($usuarioId !== null) {
            $sql .= " WHERE h.usuario_id = :usuario_id";
        }

        $sql .= " ORDER BY h.fecha DESC, h.id DESC";

        $query = $this->conexion->prepare($sql);

        if ($usuarioId !== null) {
            $query->bindValue(
                ':usuario_id',
                (int) $usuarioId,
                PDO::PARAM_INT
            );
        }

        $query->execute();

        return $query->fetchAll(PDO::FETCH_ASSOC);
    }
}
