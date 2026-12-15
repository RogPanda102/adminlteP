
<?php

$anioActual = date('Y');

$modulos = [

    [
        'nombre' => 'Cotizaciones',
        'descripcion' => 'Administración y seguimiento de cotizaciones.',
        'icono' => 'bi-file-earmark-text',
        'clase' => 'cotizaciones',
        'ruta' => BASE_URL . 'cotizaciones/' . $anioActual
    ],

    [
        'nombre' => 'Adjudicados',
        'descripcion' => 'Consulta y administración de contratos adjudicados.',
        'icono' => 'bi-trophy',
        'clase' => 'adjudicados',
        'ruta' => BASE_URL . 'adjudicados/' . $anioActual
    ],

    [
        'nombre' => 'Servicios',
        'descripcion' => 'Control y seguimiento de servicios.',
        'icono' => 'bi-briefcase',
        'clase' => 'servicios',
        'ruta' => BASE_URL . 'servicios/' . $anioActual
    ],

    [
        'nombre' => 'Documentos',
        'descripcion' => 'Gestión y consulta de documentos.',
        'icono' => 'bi-folder2-open',
        'clase' => 'documentos',
        'ruta' => BASE_URL . 'documentos'
    ]

];

?>

<style>

    /* ================================
       CONTENEDOR PRINCIPAL
    ================================= */

    .dashboard-inicio {

        position: relative;
        min-height: calc(100vh - 180px);

        display: flex;
        align-items: center;
        justify-content: center;

        padding: 35px 15px;

        overflow: hidden;

    }

    /* ================================
       LOGO DE FONDO
    ================================= */

    .dashboard-inicio::before {

        content: '';

        position: absolute;

        width: min(620px, 75vw);
        height: min(620px, 75vw);

        top: 50%;
        left: 50%;

        transform: translate(-50%, -50%);

        background-image: url('<?= BASE_URL ?>assets/img/logosvg/logo.svg');

        background-repeat: no-repeat;
        background-position: center;
        background-size: contain;

        opacity: 0.045;

        pointer-events: none;

        z-index: 0;

    }

    /* ================================
       CUADRÍCULA
    ================================= */

    .dashboard-modulos {

        position: relative;
        z-index: 1;

        width: 100%;
        max-width: 1100px;

        display: grid;

        grid-template-columns: repeat(2, minmax(0, 1fr));

        gap: 25px;

    }

    /* ================================
       TARJETAS
    ================================= */

    .dashboard-modulo {

        position: relative;

        min-height: 240px;

        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;

        padding: 30px;

        text-align: center;
        text-decoration: none;

        border-radius: 22px;

        background: rgba(255, 255, 255, 0.78);

        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);

        border: 1px solid rgba(220, 225, 235, 0.85);

        box-shadow:
            0 8px 30px rgba(30, 45, 70, 0.07);

        transition:
            transform 0.25s ease,
            box-shadow 0.25s ease,
            border-color 0.25s ease;

    }

    .dashboard-modulo:hover {

        transform: translateY(-7px);

        box-shadow:
            0 16px 40px rgba(30, 45, 70, 0.13);

        border-color: rgba(150, 165, 190, 0.6);

    }

    /* ================================
       ICONOS
    ================================= */

    .dashboard-modulo-icono {

        width: 85px;
        height: 85px;

        display: flex;
        align-items: center;
        justify-content: center;

        border-radius: 23px;

        margin-bottom: 20px;

        font-size: 42px;

    }

    .dashboard-modulo h3 {

        font-size: 25px;
        font-weight: 750;

        margin-bottom: 9px;

        color: #263247;

    }

    .dashboard-modulo p {

        font-size: 14px;

        color: #718096;

        margin-bottom: 0;

        max-width: 300px;

    }

    .dashboard-modulo-indicador {

        position: absolute;

        right: 23px;
        bottom: 23px;

        font-size: 19px;

        color: #94a3b8;

        transition: transform 0.25s ease;

    }

    .dashboard-modulo:hover .dashboard-modulo-indicador {

        transform: translateX(5px);

    }

    /* ================================
       COLORES POR MÓDULO
    ================================= */

    .dashboard-modulo.cotizaciones
    .dashboard-modulo-icono {

        background: #e8f0ff;
        color: #3975df;

    }

    .dashboard-modulo.adjudicados
    .dashboard-modulo-icono {

        background: #e6f7ed;
        color: #239b59;

    }

    .dashboard-modulo.servicios
    .dashboard-modulo-icono {

        background: #fff2df;
        color: #dc922b;

    }

    .dashboard-modulo.documentos
    .dashboard-modulo-icono {

        background: #f1eaff;
        color: #8955d5;

    }

    /* ================================
       RESPONSIVE
    ================================= */

    @media (max-width: 768px) {

        .dashboard-modulos {

            gap: 15px;

        }

        .dashboard-modulo {

            min-height: 205px;
            padding: 20px 12px;

        }

        .dashboard-modulo-icono {

            width: 68px;
            height: 68px;

            font-size: 34px;

        }

        .dashboard-modulo h3 {

            font-size: 20px;

        }

        .dashboard-modulo p {

            font-size: 12px;

        }

    }

    @media (max-width: 480px) {

        .dashboard-inicio {

            padding: 20px 5px;

        }

        .dashboard-modulos {

            grid-template-columns: 1fr;

        }

        .dashboard-modulo {

            min-height: 175px;

        }

    }

</style>


<!-- ================================
     DASHBOARD PRINCIPAL
================================= -->

<div class="dashboard-inicio">

    <div class="dashboard-modulos">

        <?php foreach ($modulos as $modulo): ?>

            <a
                href="<?= htmlspecialchars($modulo['ruta'], ENT_QUOTES, 'UTF-8') ?>"
                class="dashboard-modulo <?= $modulo['clase'] ?>"
            >

                <div class="dashboard-modulo-icono">

                    <i class="bi <?= $modulo['icono'] ?>"></i>

                </div>

                <h3>
                    <?= htmlspecialchars($modulo['nombre'], ENT_QUOTES, 'UTF-8') ?>
                </h3>

                <p>
                    <?= htmlspecialchars($modulo['descripcion'], ENT_QUOTES, 'UTF-8') ?>
                </p>

                <i class="bi bi-arrow-right dashboard-modulo-indicador"></i>

            </a>

        <?php endforeach; ?>

    </div>

</div>
