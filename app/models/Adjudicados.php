<?php

require_once __DIR__ . '/../config/database.php';

class Adjudicados
{
    private $db;

    public function __construct()
    {
        $this->db = Database::connect();
    }
    
    // =========================
    // Obtener adjudicaciones por año
    // =========================
    public function obtenerPorAnio($anio)
    {
        $sql = "
            SELECT
                ad.*,

                d.nombre AS dependencia,

                CONCAT(
                    a.nombre,
                    ' ',
                    a.apellido_paterno,
                    IF(
                        a.apellido_materno IS NULL
                        OR a.apellido_materno = '',
                        '',
                        CONCAT(' ', a.apellido_materno)
                    )
                ) AS analista

            FROM adjudicados ad

            LEFT JOIN analistas a
                ON a.id = ad.analista_id

            LEFT JOIN dependencias d
                ON d.id = ad.dependencia_id

            WHERE ad.anio = :anio
            AND ad.eliminado = 0

            ORDER BY ad.id DESC
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':anio' => $anio
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Obtener años disponibles
    // =========================
    public function obtenerAnios()
    {
        $sql = "
            SELECT DISTINCT anio
            FROM adjudicados
            WHERE anio IS NOT NULL
            ORDER BY anio DESC
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute();

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }


    // =========================
    // Actualizar adjudicación
    // =========================
    public function actualizar($datos)
    {
        $sql = "
            UPDATE adjudicados
            SET
                req = :req,
                folio = :folio,
                elaboro = :elaboro,
                partida = :partida,
                analista_id = :analista_id,
                fecha_elaboracion = :fecha_elaboracion,
                fecha_inicio_entrega = :fecha_inicio_entrega,
                fecha_fin_entrega = :fecha_fin_entrega,
                total = :total,
                dia_pago = :dia_pago,
                pago = :pago,
                dependencia_id = :dependencia_id,
                cotizacion_id = :cotizacion_id,
                anio = :anio,
                actualizado_por = :actualizado_por
            WHERE id = :id
        ";

        $stmt = $this->db->prepare($sql);

        return $stmt->execute([
            ':req' => $datos['req'],
            ':folio' => $datos['folio'],
            ':elaboro' => $datos['elaboro'],
            ':partida' => $datos['partida'],
            ':analista_id' => $datos['analista_id'] ?? null,
            ':fecha_elaboracion' => $datos['fecha_elaboracion'],
            ':fecha_inicio_entrega' => $datos['fecha_inicio_entrega'],
            ':fecha_fin_entrega' => $datos['fecha_fin_entrega'],
            ':total' => $datos['total'],
            ':dia_pago' => $datos['dia_pago'],
            ':pago' => $datos['pago'],
            ':dependencia_id' => $datos['dependencia_id'],
            ':cotizacion_id' => $datos['cotizacion_id'],
            ':anio' => $datos['anio'],
            ':actualizado_por' => $datos['actualizado_por'],
            ':id' => $datos['id']
        ]);
    }

    // =========================
    // Buscar por ID
    // =========================
    public function buscarPorId($id)
    {
        $sql = "
            SELECT
                ad.*,

                CONCAT(
                    a.nombre,
                    ' ',
                    a.apellido_paterno,
                    IF(
                        a.apellido_materno IS NULL
                        OR a.apellido_materno = '',
                        '',
                        CONCAT(' ', a.apellido_materno)
                    )
                ) AS analista

            FROM adjudicados ad

            LEFT JOIN analistas a
                ON a.id = ad.analista_id

            WHERE ad.id = :id

            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':id' => $id
        ]);

        return $stmt->fetch(PDO::FETCH_ASSOC);
    }


    // =========================
    // Guardar adjudicación
    // =========================
    public function guardar($datos)
    {
        $sql = "
            INSERT INTO adjudicados
            (
                req,
                folio,
                elaboro,
                partida,
                analista_id,
                fecha_elaboracion,
                fecha_inicio_entrega,
                fecha_fin_entrega,
                total,
                dia_pago,
                pago,
                dependencia_id,
                cotizacion_id,
                anio,
                creado_por
            )
            VALUES
            (
                :req,
                :folio,
                :elaboro,
                :partida,
                :analista_id,
                :fecha_elaboracion,
                :fecha_inicio_entrega,
                :fecha_fin_entrega,
                :total,
                :dia_pago,
                :pago,
                :dependencia_id,
                :cotizacion_id,
                :anio,
                :creado_por
            )
        ";

        $stmt = $this->db->prepare($sql);

        $ok = $stmt->execute([

            ':req' => $datos['req'],
            ':folio' => $datos['folio'],
            ':elaboro' => $datos['elaboro'],
            ':partida' => $datos['partida'],
            ':analista_id' => $datos['analista_id'] ?? null,
            ':fecha_elaboracion' => $datos['fecha_elaboracion'],
            ':fecha_inicio_entrega' => $datos['fecha_inicio_entrega'],
            ':fecha_fin_entrega' => $datos['fecha_fin_entrega'],
            ':total' => $datos['total'],
            ':dia_pago' => $datos['dia_pago'],
            ':pago' => $datos['pago'],
            ':dependencia_id' => $datos['dependencia_id'],
            ':cotizacion_id' => $datos['cotizacion_id'],
            ':anio' => $datos['anio'],
            ':creado_por' => $datos['creado_por']

        ]);
        if (!$ok) {
            return false;
        }

        return (int) $this->db->lastInsertId();
    }


    // =========================
    // Buscar catálogo genérico
    // =========================
    public function buscarCatalogo($campo, $texto)
    {
        $camposPermitidos = [
            'dependencia',
            'elaboro',
            'partida'
        ];

        if (!in_array($campo, $camposPermitidos, true)) {
            return [];
        }

        $sql = "
            SELECT DISTINCT {$campo}
            FROM cotizaciones
            WHERE eliminado = 0
            AND {$campo} <> ''
            AND {$campo} IS NOT NULL
            AND {$campo} LIKE :texto
            ORDER BY {$campo}
            LIMIT 10
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':texto' => '%' . $texto . '%'
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // =========================
    // Buscar adjudicaciones para Servicios
    // =========================
    public function buscarParaServicio($texto)
    {
        $sql = "
            SELECT
                ad.id,
                ad.req,
                ad.folio,
                ad.elaboro,
                ad.partida,
                ad.analista_id,
                ad.dependencia_id,
                d.nombre AS dependencia,

                CONCAT(
                    a.nombre,
                    ' ',
                    a.apellido_paterno,
                    IF(
                        a.apellido_materno IS NULL
                        OR a.apellido_materno = '',
                        '',
                        CONCAT(' ', a.apellido_materno)
                    )
                ) AS analista

            FROM adjudicados ad

            INNER JOIN cotizaciones c
                ON c.id = ad.cotizacion_id
                AND c.eliminado = 0
                AND c.estatus = 'enviado'

            LEFT JOIN analistas a
                ON a.id = ad.analista_id

            LEFT JOIN dependencias d
                ON d.id = ad.dependencia_id

            WHERE ad.eliminado = 0
            AND (
                ad.req LIKE :texto
                OR ad.folio LIKE :texto
            )

            ORDER BY ad.id DESC
            LIMIT 10
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':texto' => '%' . $texto . '%'
        ]);

        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    // =========================
    // Estadísticas por año
    // =========================
    public function obtenerEstadisticasPorAnio($anio)
    {
        $sql = "
            SELECT
                COUNT(*) AS total_adjudicados
            FROM adjudicados
            WHERE anio = :anio
            AND eliminado = 0
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':anio' => $anio
        ]);

        $resultado = $stmt->fetch(PDO::FETCH_ASSOC);

        return [
            'total_adjudicados' =>
                $resultado['total_adjudicados'] ?? 0
        ];
    }

    // =========================
    // Validar cotización enviada
    // =========================
    public function cotizacionEnviadaExiste($cotizacionId)
    {
        $sql = "
            SELECT id
            FROM cotizaciones
            WHERE id = :id
            AND eliminado = 0
            AND estatus = 'enviado'
            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':id' => (int) $cotizacionId
        ]);

        return (bool) $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // =========================
    // Validar adjudicación con cotización enviada
    // =========================
    public function adjudicadoConCotizacionEnviadaExiste($adjudicadoId)
    {
        $sql = "
            SELECT ad.id
            FROM adjudicados ad

            INNER JOIN cotizaciones c
                ON c.id = ad.cotizacion_id

            WHERE ad.id = :id
            AND ad.eliminado = 0
            AND c.eliminado = 0
            AND c.estatus = 'enviado'

            LIMIT 1
        ";

        $stmt = $this->db->prepare($sql);

        $stmt->execute([
            ':id' => (int) $adjudicadoId
        ]);

        return (bool) $stmt->fetch(PDO::FETCH_ASSOC);
    }

}