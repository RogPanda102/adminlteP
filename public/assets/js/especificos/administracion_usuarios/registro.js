
/* =====================================================
   ADMINISTRACIÓN DE USUARIOS
   TABLA GENERAL
===================================================== */

let tablaUsuarios;

document.addEventListener('DOMContentLoaded', function () {

    // =====================================================
    // ELEMENTOS
    // =====================================================

    const contenedor = document.getElementById('tabla-usuarios');
    const buscador = document.getElementById('buscar-usuarios');

    if (!contenedor || typeof Tabulator === 'undefined') {
        console.error('No se pudo inicializar la tabla de usuarios.');
        return;
    }

    // =====================================================
    // DATOS
    // =====================================================

    const usuarios = window.usuarios || [];

    // =====================================================
    // CAMBIO DE ROL
    // =====================================================

    const roles = window.roles || [];

    const modalCambiarRolElemento = document.getElementById('modalCambiarRol');

    const modalCambiarRol = modalCambiarRolElemento
        ? bootstrap.Modal.getOrCreateInstance(modalCambiarRolElemento)
        : null;

    const selectorRol = document.getElementById('cambiar-rol-selector');

    const inputUsuarioId = document.getElementById('cambiar-rol-usuario-id');

    const nombreUsuarioRol = document.getElementById('cambiar-rol-nombre');

    const rolActualUsuario = document.getElementById('cambiar-rol-actual');

    const botonGuardarRol = document.getElementById('btn-guardar-cambio-rol');


    // =====================================================
    // CARGAR ROLES EN EL SELECTOR
    // =====================================================

    if (selectorRol) {

        roles.forEach(rol => {

            const opcion = document.createElement('option');

            opcion.value = rol.id;
            opcion.textContent = rol.nombre;

            selectorRol.appendChild(opcion);

        });

    }


    // =====================================================
    // ABRIR MODAL DE CAMBIO DE ROL
    // =====================================================

    function abrirModalCambiarRol(usuario) {

        if (!modalCambiarRol || !usuario) {
            console.error('No se pudo abrir el modal de cambio de rol.');
            return;
        }

        inputUsuarioId.value = usuario.id;

        nombreUsuarioRol.textContent =
            usuario.nombre_completo || usuario.nick || 'Sin nombre';

        rolActualUsuario.textContent =
            usuario.rol || 'Sin rol asignado';

        selectorRol.value = String(usuario.rol_id || '');

        modalCambiarRol.show();

    }


    // =====================================================
    // GUARDAR CAMBIO DE ROL
    // =====================================================

    botonGuardarRol?.addEventListener('click', async function () {

        const usuarioId = Number(inputUsuarioId.value);
        const nuevoRolId = Number(selectorRol.value);

        // Validar selección
        if (!usuarioId || !nuevoRolId) {
            if (typeof toastr !== 'undefined') {
                toastr.warning('Selecciona un usuario y un nuevo rol.');
            }
            return;
        }

        // Obtener nombre del nuevo rol
        const nuevoRol = roles.find(
            rol => Number(rol.id) === nuevoRolId
        );

        if (!nuevoRol) {
            if (typeof toastr !== 'undefined') {
                toastr.error('El rol seleccionado no es válido.');
            }
            return;
        }

        // Guardar estado original del botón
        const contenidoOriginal = botonGuardarRol.innerHTML;

        botonGuardarRol.disabled = true;
        botonGuardarRol.innerHTML = `
            <span class="spinner-border spinner-border-sm me-2"
                  aria-hidden="true"></span>
            Guardando...
        `;

        try {

            const respuesta = await fetch(
                `${window.BASE_URL}administracion/usuarios/cambiar-rol`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        usuario_id: usuarioId,
                        rol_id: nuevoRolId
                    })
                }
            );

            const resultado = await respuesta.json();

            if (!respuesta.ok || !resultado.ok) {
                throw new Error(
                    resultado.mensaje || 'No se pudo actualizar el rol.'
                );
            }

            // Actualizar los datos locales
            const usuario = usuarios.find(
                item => Number(item.id) === usuarioId
            );

            if (usuario) {
                usuario.rol_id = nuevoRolId;
                usuario.rol = nuevoRol.nombre;
            }

            // Actualizar la fila de Tabulator
            const fila = tablaUsuarios.getRows().find(
                row => Number(row.getData().id) === usuarioId
            );

            if (fila) {
                await fila.update({
                    rol_id: nuevoRolId,
                    rol: nuevoRol.nombre
                });
            }

            // Actualizar el rol actual del modal
            rolActualUsuario.textContent = nuevoRol.nombre;

            // Cerrar modal
            modalCambiarRol.hide();

            if (typeof toastr !== 'undefined') {
                toastr.success(
                    resultado.mensaje || 'Rol actualizado correctamente.'
                );
            }

        } catch (error) {

            console.error('Error al cambiar el rol:', error);

            if (typeof toastr !== 'undefined') {
                toastr.error(error.message || 'Ocurrió un error al cambiar el rol.');
            } else {
                alert(error.message || 'Ocurrió un error al cambiar el rol.');
            }

        } finally {

            botonGuardarRol.disabled = false;
            botonGuardarRol.innerHTML = contenidoOriginal;

        }

    });


    // =====================================================
    // FORMATO DE FECHA
    // =====================================================

    function formatearFecha(fecha) {

        if (!fecha) return '';

        const fechaValida = new Date(
            String(fecha).replace(' ', 'T')
        );

        if (isNaN(fechaValida.getTime())) return '';

        return fechaValida.toLocaleString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // =====================================================
    // CREAR ELEMENTO DE TEXTO SEGURO
    // =====================================================

    function crearTexto(texto, clase = '') {

        const elemento = document.createElement('span');

        elemento.className = clase;
        elemento.textContent = texto ?? '';

        return elemento;
    }

    // =====================================================
    // ESCAPAR TEXTO PARA TARJETAS MÓVILES
    // =====================================================

    function escaparHTML(valor) {

        return String(valor ?? '').replace(/[&<>"']/g, caracter => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[caracter]);
    }

    // =====================================================
    // TABLA USUARIOS
    // =====================================================

    tablaUsuarios = new Tabulator('#tabla-usuarios', {

        layout: 'fitColumns',

        pagination: true,
        paginationSize: 10,
        paginationSizeSelector: [10, 25, 50],

        movableColumns: true,

        responsiveLayout: false,

        placeholder: 'No hay usuarios registrados.',
                // =====================================================
        // VISTA RESPONSIVE
        // =====================================================

        rowFormatter: function (row) {

            const data = row.getData();
            const el = row.getElement();

            el.classList.remove('usuarios-mobile-card');

            // =============================================
            // VISTA MÓVIL
            // =============================================

            if (window.innerWidth <= 767) {

                el.classList.add('usuarios-mobile-card');

                const nick = escaparHTML(data.nick || 'Sin usuario');
                const nombre = escaparHTML(data.nombre_completo || 'Sin nombre');
                const rol = escaparHTML(data.rol || 'Sin rol asignado');

                const fecha = escaparHTML(
                    formatearFecha(data.fecha_registro) || 'Sin fecha registrada'
                );

                el.innerHTML = `

                    <div class="usuarios-mobile-header">

                        <div class="usuarios-mobile-title">

                            <div class="usuarios-mobile-icon">
                                <i class="bi bi-person-circle"></i>
                            </div>

                            <div>

                                <div class="usuarios-mobile-label">
                                    USUARIO
                                </div>

                                <div class="usuarios-mobile-nick">
                                    ${nick}
                                </div>

                            </div>

                        </div>

                        <span class="badge bg-primary rounded-pill px-3 py-2">
                            ${rol}
                        </span>

                    </div>

                    <div class="usuarios-mobile-body">

                        <div class="usuarios-mobile-row">

                            <span class="usuarios-mobile-label-data">
                                <i class="bi bi-person"></i>
                                Nombre
                            </span>

                            <span class="usuarios-mobile-value">
                                ${nombre}
                            </span>

                        </div>

                        <div class="usuarios-mobile-row">

                            <span class="usuarios-mobile-label-data">
                                <i class="bi bi-calendar-check"></i>
                                Fecha de registro
                            </span>

                            <span class="usuarios-mobile-value">
                                ${fecha}
                            </span>

                        </div>

                    </div>

                    <div class="usuarios-mobile-footer">

                        <button
                            type="button"
                            class="btn btn-sm btn-outline-primary rounded-pill px-3 btn-historial-usuario"
                        >
                            <i class="bi bi-clock-history me-1"></i>
                            Ver historial
                        </button>

                    </div>

                `;

                const botonHistorial = el.querySelector('.btn-historial-usuario');

                botonHistorial?.addEventListener('click', function (e) {

                    e.preventDefault();

                    window.location.href =
                        `${window.BASE_URL}administracion/historial/usuario/${data.id}`;

                });

            }

        },

        columns: [

            // =============================================
            // NICK
            // =============================================

            {
                title: 'NICK',
                field: 'nick',
                minWidth: 110,
                hozAlign: 'center',

                formatter: function (cell) {

                    return crearTexto(
                        cell.getValue() || '—',
                        'fw-semibold'
                    );
                }
            },

            // =============================================
            // NOMBRE DEL USUARIO
            // =============================================

            {
                title: 'NOMBRE DEL USUARIO',
                field: 'nombre_completo',
                minWidth: 180,

                formatter: function (cell) {

                    return crearTexto(
                        cell.getValue() || 'Sin nombre',
                        'fw-semibold'
                    );
                }
            },

            // =============================================
            // ROL
            // =============================================            
            {
                title: 'ROL',
                field: 'rol',
                hozAlign: 'center',
                minWidth: 150,

                formatter: function (cell) {

                    const usuario = cell.getRow().getData();

                    const rol = usuario.rol || 'Sin rol asignado';

                    const normalizado = rol.toLowerCase();

                    let clase = 'bg-secondary';

                    if (normalizado === 'administrador') {
                        clase = 'bg-primary';
                    } else if (normalizado === 'usuario') {
                        clase = 'bg-info text-dark';
                    }

                    // Contenedor
                    const contenedorRol = document.createElement('div');

                    contenedorRol.className = 'dropdown d-inline-block';

                    // Botón del rol
                    const botonRol = document.createElement('button');

                    botonRol.type = 'button';

                    botonRol.className = `
                        badge ${clase}
                        rounded-pill
                        px-3 py-2
                        border-0
                        dropdown-toggle
                    `;

                    botonRol.textContent = rol;

                    botonRol.setAttribute('data-bs-toggle', 'dropdown');
                    botonRol.setAttribute('aria-expanded', 'false');

                    // Menú
                    const menu = document.createElement('ul');

                    menu.className = 'dropdown-menu shadow-sm';

                    // Opción cambiar rol
                    const elemento = document.createElement('li');

                    const opcion = document.createElement('button');

                    opcion.type = 'button';
                    opcion.className = 'dropdown-item';

                    opcion.innerHTML = `
                        <i class="bi bi-shield-lock me-2"></i>
                        Cambiar rol
                    `;

                    opcion.addEventListener('click', function (e) {

                        e.preventDefault();
                        e.stopPropagation();

                        abrirModalCambiarRol(usuario);

                    });

                    elemento.appendChild(opcion);
                    menu.appendChild(elemento);

                    contenedorRol.appendChild(botonRol);
                    contenedorRol.appendChild(menu);

                    return contenedorRol;
                }
            },

            // =============================================
            // FECHA DE REGISTRO
            // =============================================

            {
                title: 'FECHA DE REGISTRO',
                field: 'fecha_registro',
                minWidth: 170,

                formatter: function (cell) {

                    const fecha = cell.getValue();

                    const contenedor = document.createElement('div');
                    contenedor.className = 'd-flex align-items-center gap-2';

                    const icono = document.createElement('i');
                    icono.className = 'bi bi-calendar-check text-primary';

                    const texto = crearTexto(
                        formatearFecha(fecha) || 'Sin fecha registrada',
                        'text-body-secondary'
                    );

                    contenedor.appendChild(icono);
                    contenedor.appendChild(texto);

                    return contenedor;
                }
            },

            // =============================================
            // ACCIONES
            // =============================================

            {
                title: 'ACCIONES',
                field: 'id',
                hozAlign: 'center',
                headerSort: false,
                minWidth: 140,

                formatter: function (cell) {

                    const boton = document.createElement('button');

                    boton.type = 'button';
                    boton.className = 'btn btn-sm btn-outline-primary rounded-pill px-3';

                    boton.innerHTML = `
                        <i class="bi bi-clock-history me-1"></i>
                        Ver historial
                    `;

                    boton.addEventListener('click', function (e) {

                        e.stopPropagation();

                        const usuario = cell.getRow().getData();

                        window.location.href =
                            `${window.BASE_URL}administracion/historial/usuario/${usuario.id}`;

                    });

                    return boton;
                }
            }

        ],

        data: usuarios

    });

    // =====================================================
    // REDIBUJAR AL CAMBIAR ENTRE MÓVIL Y ESCRITORIO
    // =====================================================

    let vistaMovilAnterior = window.innerWidth <= 767;

    window.addEventListener('resize', function () {

        const vistaMovilActual = window.innerWidth <= 767;

        if (vistaMovilActual !== vistaMovilAnterior) {

            vistaMovilAnterior = vistaMovilActual;

            tablaUsuarios.redraw(true);

        }

    });

    // =====================================================
    // BUSCADOR GENERAL
    // =====================================================

    buscador?.addEventListener('input', function () {

        const termino = this.value
            .trim()
            .toLowerCase();

        if (!termino) {
            tablaUsuarios.clearFilter();
            return;
        }

        tablaUsuarios.setFilter(function (data) {

            return [
                data.nick,
                data.nombre_completo,
                data.rol,
                data.fecha_registro
            ].some(valor =>
                String(valor ?? '')
                    .toLowerCase()
                    .includes(termino)
            );

        });

    });

});
