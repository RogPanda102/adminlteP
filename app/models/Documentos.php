
<?php

require_once __DIR__ . '/../config/database.php';

class Documentos
{
    private $db;

    public function __construct()
    {
        $this->db = Database::connect();
    }

    // =========================
    // OBTENER CLASIFICACIONES ACTIVAS
    // =========================
    public function obtenerClasificacionesActivas()
    {
        $sql = "
            SELECT
                id,
                nombre,
                slug,
                descripcion,
                orden
            FROM clasificaciones_documentos
            WHERE activo = 1
            ORDER BY orden ASC, nombre ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================
    // OBTENER CLASIFICACIÓN POR ID
    // =========================
    public function obtenerClasificacionPorId($id)
    {
        $sql = "
            SELECT
                id,
                nombre,
                slug,
                descripcion,
                activo,
                orden
            FROM clasificaciones_documentos
            WHERE id = ?
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            (int) $id
        ]);

        $clasificacion = $stmt->fetch(PDO::FETCH_ASSOC);

        return $clasificacion ?: null;
    }


    // =========================
    // OBTENER DOCUMENTOS DE UN REGISTRO
    // Método original: se conserva
    // para los módulos individuales.
    // =========================
    public function obtenerPorRegistro($modulo, $registro_id)
    {
        $sql = "
            SELECT
                d.*,
                c.nombre AS clasificacion_nombre,
                c.slug AS clasificacion_slug,
                u.nombre AS usuario_nombre
            FROM documentos d
            LEFT JOIN clasificaciones_documentos c
                ON c.id = d.clasificacion_id
            LEFT JOIN usuarios u
                ON u.id = d.subido_por
            WHERE d.modulo = ?
              AND d.registro_id = ?
            ORDER BY d.fecha_creacion DESC
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            $modulo,
            (int) $registro_id
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================
    // OBTENER DOCUMENTOS POR FOLIO Y REQ
    // Busca en los tres módulos.
    // =========================
    public function obtenerPorFolioReq($folio, $req)
    {
        $sql = "
            SELECT
                d.*,
                c.nombre AS clasificacion_nombre,
                c.slug AS clasificacion_slug,
                u.nombre AS usuario_nombre
            FROM documentos d

            INNER JOIN (
                SELECT
                    'cotizaciones' AS modulo,
                    c.id AS registro_id,
                    TRIM(COALESCE(c.folio, '')) AS folio,
                    TRIM(COALESCE(c.req, '')) AS req
                FROM cotizaciones c
                WHERE COALESCE(c.eliminado, 0) = 0

                UNION ALL

                SELECT
                    'servicios' AS modulo,
                    s.id AS registro_id,
                    TRIM(COALESCE(s.folio, '')) AS folio,
                    TRIM(COALESCE(s.req, '')) AS req
                FROM servicios s

                UNION ALL

                SELECT
                    'adjudicados' AS modulo,
                    a.id AS registro_id,
                    TRIM(COALESCE(a.folio, '')) AS folio,
                    TRIM(COALESCE(a.req, '')) AS req
                FROM adjudicados a
                WHERE COALESCE(a.eliminado, 0) = 0
            ) AS registros
                ON registros.modulo = d.modulo
                AND registros.registro_id = d.registro_id

            LEFT JOIN clasificaciones_documentos c
                ON c.id = d.clasificacion_id

            LEFT JOIN usuarios u
                ON u.id = d.subido_por

            WHERE registros.folio = ?
              AND registros.req = ?

            ORDER BY d.fecha_creacion DESC
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            trim((string) $folio),
            trim((string) $req)
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // OBTENER DESTINOS POR FOLIO Y REQ
    // Busca registros de Cotizaciones y Adjudicados,
    // incluso si todavía no tienen documentos.
    // =========================
    public function obtenerDestinosPorFolioReq($folio, $req)
    {
        $sql = "
            SELECT
                'cotizaciones' AS modulo,
                c.id AS registro_id,
                CONCAT('Cotización #', c.id) AS destino
            FROM cotizaciones c
            WHERE TRIM(COALESCE(c.folio, '')) = ?
            AND TRIM(COALESCE(c.req, '')) = ?
            AND COALESCE(c.eliminado, 0) = 0

            UNION ALL

            SELECT
                'adjudicados' AS modulo,
                a.id AS registro_id,
                CONCAT('Adjudicado #', a.id) AS destino
            FROM adjudicados a
            WHERE TRIM(COALESCE(a.folio, '')) = ?
            AND TRIM(COALESCE(a.req, '')) = ?
            AND COALESCE(a.eliminado, 0) = 0

            ORDER BY modulo, registro_id
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            trim((string) $folio),
            trim((string) $req),
            trim((string) $folio),
            trim((string) $req)
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // OBTENER DOCUMENTO POR ID
    // =========================
    public function obtenerPorId($id)
    {
        $sql = "
            SELECT
                d.*,
                c.nombre AS clasificacion_nombre,
                c.slug AS clasificacion_slug,
                u.nombre AS usuario_nombre
            FROM documentos d
            LEFT JOIN clasificaciones_documentos c
                ON c.id = d.clasificacion_id
            LEFT JOIN usuarios u
                ON u.id = d.subido_por
            WHERE d.id = ?
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            (int) $id
        ]);

        $documento = $stmt->fetch(PDO::FETCH_ASSOC);

        return $documento ?: null;
    }


    // =========================
    // GUARDAR DOCUMENTO
    // =========================
    public function guardar(
        string $modulo,
        int $registro_id,
        int $clasificacion_id,
        string $tipo,
        string $nombre_original,
        string $nombre_archivo,
        string $ruta,
        string $extension,
        string $mime,
        int $tamano,
        ?int $subido_por = null
    ): int {

        $sql = "
            INSERT INTO documentos (
                modulo,
                registro_id,
                tipo,
                clasificacion_id,
                nombre_original,
                nombre_archivo,
                ruta,
                extension,
                mime,
                tamano,
                subido_por
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            $modulo,
            $registro_id,
            $tipo,
            $clasificacion_id,
            $nombre_original,
            $nombre_archivo,
            $ruta,
            $extension,
            $mime,
            $tamano,
            $subido_por
        ]);

        return (int) $this->db->lastInsertId();
    }

    // =========================
    // OBTENER IDs DE REGISTROS
    // POR FOLIO Y REQ
    // =========================
    public function obtenerIdsPorFolioReq($folio, $req)
    {
        $sql = "
            SELECT
                registros.modulo,
                registros.registro_id
            FROM (
                SELECT
                    'cotizaciones' AS modulo,
                    c.id AS registro_id,
                    TRIM(COALESCE(c.folio, '')) AS folio,
                    TRIM(COALESCE(c.req, '')) AS req
                FROM cotizaciones c
                WHERE COALESCE(c.eliminado, 0) = 0

                UNION ALL

                SELECT
                    'servicios' AS modulo,
                    s.id AS registro_id,
                    TRIM(COALESCE(s.folio, '')) AS folio,
                    TRIM(COALESCE(s.req, '')) AS req
                FROM servicios s

                UNION ALL

                SELECT
                    'adjudicados' AS modulo,
                    a.id AS registro_id,
                    TRIM(COALESCE(a.folio, '')) AS folio,
                    TRIM(COALESCE(a.req, '')) AS req
                FROM adjudicados a
                WHERE COALESCE(a.eliminado, 0) = 0
            ) AS registros

            WHERE registros.folio = ?
            AND registros.req = ?
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            trim((string) $folio),
            trim((string) $req)
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================
    // OBTENER CARPETAS DEL GESTOR
    // AGRUPADAS POR FOLIO Y REQ
    // =========================
    public function obtenerRegistrosGestor()
    {
        $sql = "
            SELECT
                registros.folio,
                registros.req,
                COUNT(DISTINCT CONCAT(
                    registros.modulo,
                    '-',
                    registros.registro_id
                )) AS total_registros_origen,
                COUNT(documentos.id) AS total_documentos

            FROM (
                SELECT
                    'cotizaciones' AS modulo,
                    c.id AS registro_id,
                    TRIM(COALESCE(c.folio, '')) AS folio,
                    TRIM(COALESCE(c.req, '')) AS req
                FROM cotizaciones c
                WHERE COALESCE(c.eliminado, 0) = 0

                UNION ALL

                SELECT
                    'servicios' AS modulo,
                    s.id AS registro_id,
                    TRIM(COALESCE(s.folio, '')) AS folio,
                    TRIM(COALESCE(s.req, '')) AS req
                FROM servicios s

                UNION ALL

                SELECT
                    'adjudicados' AS modulo,
                    a.id AS registro_id,
                    TRIM(COALESCE(a.folio, '')) AS folio,
                    TRIM(COALESCE(a.req, '')) AS req
                FROM adjudicados a
                WHERE COALESCE(a.eliminado, 0) = 0
            ) AS registros

            LEFT JOIN documentos
                ON documentos.modulo = registros.modulo
                AND documentos.registro_id = registros.registro_id

            GROUP BY
                registros.folio,
                registros.req

            ORDER BY
                registros.folio DESC,
                registros.req ASC
        ";

        $stmt = $this->db->prepare($sql);
        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================================
    // ELIMINAR DOCUMENTO
    // BORRADO PERMANENTE
    // =========================================
    public function eliminar($id)
    {
        $sql = "
            DELETE FROM documentos
            WHERE id = ?
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            (int) $id
        ]);

        return $stmt->rowCount() > 0;
    }

}
