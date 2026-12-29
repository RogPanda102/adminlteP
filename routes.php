<?php

$router = new Router();

/*
|--------------------------------------------------------------------------
| AUTH LOGIN REGISTRO
|--------------------------------------------------------------------------
*/

$router->get('/', 'auth\AuthController@login');
$router->get('/login', 'auth\AuthController@login');
$router->post('/login', 'auth\AuthController@autenticar');
$router->get('/logout', 'auth\AuthController@logout');
$router->get('/registro', 'auth\AuthController@registro');
$router->post('/registro', 'auth\AuthController@guardarRegistro');

// $router->post(
//     '/sesion/actividad',
//     'auth\AuthController@registrarActividad'
// );

$router->get(
    '/sesion/estado',
    'auth\AuthController@estadoSesion'
);

/*
|--------------------------------------------------------------------------
| VERIFICACIÓN DE CORREO
|--------------------------------------------------------------------------
*/

$router->get(
    '/verificar-correo',
    'auth\AuthController@verificarCorreo'
);

$router->post(
    '/confirmar-codigo',
    'auth\AuthController@confirmarCodigo'
);

$router->post(
    '/reenviar-codigo',
    'auth\AuthController@reenviarCodigo'
);

/*
|--------------------------------------------------------------------------
| PANEL
|--------------------------------------------------------------------------
*/
$router->get('/dashboard', 'HomeController@index');

/*
|--------------------------------------------------------------------------
| OPERACIONES - LOGÍSTICA
|--------------------------------------------------------------------------
*/

$router->get('/logistica', 'operaciones\LogisticaController@index');
/*
|--------------------------------------------------------------------------
| OPERACIONES - INVENTARIO
|--------------------------------------------------------------------------
*/

$router->get(
    '/inventario',
    'operaciones\InventarioController@index'
);

$router->get(
    '/inventario/producto/{id}',
    'operaciones\InventarioController@obtenerProducto'
);

$router->post(
    '/inventario/guardar',
    'operaciones\InventarioController@guardar'
);

$router->post(
    '/inventario/actualizar',
    'operaciones\InventarioController@actualizar'
);

$router->post(
    '/inventario/eliminar',
    'operaciones\InventarioController@eliminar'
);

/*
|------------------------------------------------------------------
| OPERACIONES - COTIZACIONES
|------------------------------------------------------------------
*/

$router->get(
    '/cotizaciones/{anio}',
    'operaciones\CotizacionesController@cotizaciones'
);
$router->get(
    '/historial/cotizaciones',
    'operaciones\HistorialController@cotizaciones'
);

/*
|------------------------------------------------------------------
| OPERACIONES - COTIZACIONES / FORMULARIO / GUARDAR FORMULARIO
|------------------------------------------------------------------
*/

$router->get(
    '/cotizaciones/nueva',
    'operaciones\CotizacionesController@nueva'
);
$router->post(
    '/cotizaciones/guardar',
    'operaciones\CotizacionesController@guardar'
);
$router->post(
    '/cotizaciones/update',
    'operaciones\CotizacionesController@update'
);

$router->get(
    '/cotizaciones/documentos',
    'operaciones\DocumentosController@documentos'
);

$router->post(
    '/cotizaciones/documentos/subir',
    'operaciones\DocumentosController@subirDocumento'
);

$router->get(
    '/cotizaciones/documentos/ver',
    'operaciones\DocumentosController@ver'
);

$router->get(
    '/cotizaciones/buscar',
    'operaciones\CotizacionesController@buscarAjax'
);
$router->get(
    '/cotizaciones/buscarCatalogoAjax',
    'operaciones\CotizacionesController@buscarCatalogoAjax'
);

$router->get(
    '/cotizaciones/progresoExpedienteAjax',
    'operaciones\CotizacionesController@progresoExpedienteAjax'
);

$router->post(
    '/cotizaciones/guardarProveedorAjax',
    'operaciones\CotizacionesController@guardarProveedorAjax'
); 
// este lo agregamos uno antes del proveedores.

/*
|------------------------------------------------------------------
| OPERACIONES - ADJUDICADOS 2026 - 2025
|------------------------------------------------------------------
*/

$router->get(
    '/adjudicados/{anio}',
    'operaciones\AdjudicadosController@adjudicados'
);

$router->get(
    '/historial/adjudicados',
    'operaciones\HistorialController@adjudicados'
);

/*
|------------------------------------------------------------------
| OPERACIONES - ADJUDICADOS / FORMULARIO / GUARDAR FORMULARIO
|------------------------------------------------------------------
*/

$router->get(
    '/adjudicados/nueva',
    'operaciones\AdjudicadosController@nueva'
);

$router->post(
    '/adjudicados/guardar',
    'operaciones\AdjudicadosController@guardar'
);

$router->get(
    '/adjudicados/buscarCatalogoAjax',
    'operaciones\AdjudicadosController@buscarCatalogoAjax'
);

$router->post(
    '/adjudicados/update',
    'operaciones\AdjudicadosController@update'
);

$router->get(
    '/adjudicados/documentos',
    'operaciones\DocumentosController@documentos'
);

$router->post(
    '/adjudicados/documentos/subir',
    'operaciones\DocumentosController@subirDocumento'
);

$router->get(
    '/adjudicados/documentos/ver',
    'operaciones\DocumentosController@ver'
);

/*
|------------------------------------------------------------------
| OPERACIONES - SERVICIOS
|------------------------------------------------------------------
*/

$router->get(
    '/servicios/{anio}',
    'operaciones\ServiciosController@servicios'
);

/*
|------------------------------------------------------------------
| OPERACIONES - SERVICIOS / FORMULARIO / GUARDAR FORMULARIO
|------------------------------------------------------------------
*/

$router->get(
    '/servicios/nueva',
    'operaciones\ServiciosController@nueva'
);

$router->post(
    '/servicios/guardar',
    'operaciones\ServiciosController@guardar'
);

$router->post(
    '/servicios/actualizar',
    'operaciones\ServiciosController@actualizar'
);

$router->get(
    '/servicios/buscar',
    'operaciones\ServiciosController@buscar'
);

$router->get(
    '/servicios/buscar-dependencia',
    'operaciones\ServiciosController@buscarDependencia'
);

$router->get(
    '/servicios/buscar-tipo-servicio',
    'operaciones\ServiciosController@buscarTipoServicio'
);

/*
|------------------------------------------------------------------
| DATOS AJAX / DASHBOARD
|------------------------------------------------------------------
*/

$router->get(
    '/dashboard/estadisticas',
    'HomeController@estadisticas'
);



/*
|------------------------------------------------------------------
| CATALOGO - PROVEEDORES
|------------------------------------------------------------------
*/

$router->get(
    '/proveedores',
    'operaciones\ProveedoresController@index'
);

$router->get(
    '/proveedores/nueva',
    'operaciones\ProveedoresController@nueva'
);

$router->post(
    '/proveedores/guardar',
    'operaciones\ProveedoresController@guardar'
);

$router->post(
    '/proveedores/guardarAjax',
    'operaciones\ProveedoresController@guardarAjax'
);


/*
|------------------------------------------------------------------
| DEPENDENCIAS
|------------------------------------------------------------------
*/

$router->post(
    '/dependencias/guardarAjax',
    'operaciones\DependenciasController@guardarAjax'
);
/*
|------------------------------------------------------------------
| CATALOGO - CONTACTO
|------------------------------------------------------------------
*/

$router->get(
    '/contactos',
    'operaciones\ContactosController@index'
);

$router->get(
    '/contactos/nueva',
    'operaciones\ContactosController@nueva'
);

$router->post(
    '/contactos/guardarAnalista',
    'operaciones\ContactosController@guardarAnalista'
);

$router->post(
    '/contactos/guardarAnalistaAjax',
    'operaciones\ContactosController@guardarAnalistaAjax'
);

$router->post(
    '/contactos/guardarEncargado',
    'operaciones\ContactosController@guardarEncargado'
);



/*
|------------------------------------------------------------------
| ADMINISTRACION - USUARIO - PERFIL
|------------------------------------------------------------------
*/

$router->get(
    '/perfil',
    'operaciones\UsuarioController@perfil'
);

$router->get(
    '/perfil/estadisticasCotizaciones',
    'operaciones\UsuarioController@estadisticasCotizaciones'
);

$router->post(
    '/perfil/actualizarPassword',
    'operaciones\UsuarioController@actualizarPassword'
);

$router->post(
    '/perfil/actualizar',
    'operaciones\UsuarioController@actualizar'
);

$router->post(
    '/perfil/actualizarFoto',
    'operaciones\UsuarioController@actualizarFoto'
);


/*
|--------------------------------------------------------------------------
| ADMINISTRACION - USUARIOS
|--------------------------------------------------------------------------
*/

$router->get(
    '/administracion/usuarios',
    'operaciones\AdministracionUsuariosController@index'
);

$router->get(
    '/administracion/usuarios/registro',
    'operaciones\AdministracionUsuariosController@registro'
);

$router->get(
    '/administracion/historial',
    'operaciones\AdministracionUsuariosController@historial'
);

$router->get(
    '/administracion/historial/usuario/{id}',
    'operaciones\AdministracionUsuariosController@historial'
);

$router->post(
    '/administracion/usuarios/cambiar-rol',
    'operaciones\AdministracionUsuariosController@cambiarRol'
);

/*
|--------------------------------------------------------------------------
| NOTIFICACIONES
|--------------------------------------------------------------------------
*/

$router->get(
    '/notificaciones',
    'operaciones\NotificacionesController@index'
);

$router->get(
    '/notificaciones/abrir',
    'operaciones\NotificacionesController@abrir'
);

$router->post(
    '/notificaciones/marcar-leida',
    'operaciones\NotificacionesController@marcarLeida'
);

$router->post(
    '/notificaciones/marcar-todas',
    'operaciones\NotificacionesController@marcarTodas'
);
/*
|--------------------------------------------------------------------------
| DOCUMENTOS
|--------------------------------------------------------------------------
*/

$router->get(
    '/documentos',
    'operaciones\DocumentosController@index'
);

$router->get(
    '/documentos/destinos',
    'operaciones\DocumentosController@destinos'
);

$router->get(
    '/documentos/descargar-expediente',
    'operaciones\DocumentosController@descargarExpediente'
);

$router->post(
    '/documentos/eliminar',
    'operaciones\DocumentosController@eliminarDocumento'
);

/*
|------------------------------------------------------------------
| BUSQUEDA GLOBAL
|------------------------------------------------------------------
*/

$router->get(
    '/busqueda-global',
    'operaciones\BusquedaGlobalController@buscar'
);

$router->get(
    '/busqueda-global/detalle',
    'operaciones\BusquedaGlobalController@detalle'
);

$router->get(
    '/busqueda-global/descargar',
    'operaciones\BusquedaGlobalController@descargar'
);

/*
|--------------------------------------------------------------------------
| NOTAS RÁPIDAS
|--------------------------------------------------------------------------
*/

$router->get(
    '/notas/listar',
    'operaciones\NotaController@listar'
);

$router->post(
    '/notas/guardar',
    'operaciones\NotaController@guardar'
);

$router->post(
    '/notas/actualizar',
    'operaciones\NotaController@actualizar'
);

$router->post(
    '/notas/eliminar',
    'operaciones\NotaController@eliminar'
);

$router->post(
    '/notas/cambiar-estado',
    'operaciones\NotaController@cambiarEstado'
);

$router->post(
    '/notas/cambiar-fijada',
    'operaciones\NotaController@cambiarFijada'
);

/*
|--------------------------------------------------------------------------
| NOTAS RÁPIDAS FIN
|--------------------------------------------------------------------------
*/


/*
|--------------------------------------------------------------------------
| EJECUTAR ROUTER
|--------------------------------------------------------------------------
*/

$router->dispatch();