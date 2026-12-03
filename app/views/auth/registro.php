<!doctype html>
<html lang="en">
  <!--begin::Head-->
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <title><?= NOMBRE_SISTEMA ?></title>

    <!--begin::Accessibility Meta Tags-->
    <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes" />
    <meta name="color-scheme" content="light dark" />
    <meta name="theme-color" content="#007bff" media="(prefers-color-scheme: light)" />
    <meta name="theme-color" content="#1a1a1a" media="(prefers-color-scheme: dark)" />
    <!--end::Accessibility Meta Tags-->

    <!--begin::Primary Meta Tags-->
    <meta name="title" content="AdminLTE 4 | Login Page v2" />
    <meta name="author" content="ColorlibHQ" />
    <meta
      name="description"
      content="AdminLTE is a Free Bootstrap 5 Admin Dashboard, 30 example pages using Vanilla JS. Fully accessible with WCAG 2.1 AA compliance."
    />
    <meta
      name="keywords"
      content="bootstrap 5, bootstrap, bootstrap 5 charts, bootstrap 5 dashboard, bootstrap 5 charts, bootstrap 5 calendar, bootstrap 5 datepicker, vanilla js datatable"
    />
    <!--end::Primary Meta Tags-->

    <!--begin::Accessibility Features-->
    <meta name="supported-color-schemes" content="light dark" />
    <link rel="preload" href="<?= BASE_URL ?>css/adminlte.css" as="style" />
    <!--end::Accessibility Features-->

    <!--begin::Fonts-->
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/@fontsource/source-sans-3@5.0.12/index.css"
      integrity="sha256-tXJfXfp6Ewt1ilPzLDtQnJV4hclT9XuaZUKyUvmyr+Q="
      crossorigin="anonymous"
      media="print"
      onload="this.media = 'all'"
    />
    <!--end::Fonts-->

    <!--begin::Third Party Plugin(OverlayScrollbars)-->
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/overlayscrollbars@2.11.0/styles/overlayscrollbars.min.css"
      crossorigin="anonymous"
    />
    <!--end::Third Party Plugin(OverlayScrollbars)-->

    <!--begin::Third Party Plugin(Bootstrap Icons)-->
    <link
      rel="stylesheet"
      href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css"
      crossorigin="anonymous"
    />
    <!--end::Third Party Plugin(Bootstrap Icons)-->

    <!--begin::Required Plugin(AdminLTE)-->
    <link rel="stylesheet" href="<?= BASE_URL ?>css/adminlte.css" />
    <!--end::Required Plugin(AdminLTE)-->

    <!-- TOASTR CSS -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/toastr.min.css">

    <script src="https://unpkg.com/@lottiefiles/lottie-player@latest/dist/lottie-player.js"></script>

  </head>
  <!--end::Head-->

  <!--begin::Body-->
  <body class="login-page bg-body-secondary">

    <div class="login-box">

      <div class="card card-outline card-primary">

        <div class="card-body login-card-body">

          <div class="text-center mb-4">

            <a
              href="<?= BASE_URL ?>login"
              class="fw-bold text-secondary text-decoration-none"
            >
              Iniciar sesión
            </a>

            <span class="mx-3 text-muted">|</span>

            <a
              href="<?= BASE_URL ?>registro"
              class="fw-bold text-primary border-bottom border-primary pb-1 text-decoration-none"
            >
              Registrarse
            </a>

          </div>

          <p class="login-box-msg">
            Crear cuenta en Pandasoft
          </p>

          <form
            action="<?= BASE_URL ?>registro"
            method="POST"
            id="formRegistro"
          >

            <!-- NOMBRE -->

            <div class="input-group mb-3">

              <div class="form-floating">

                <input
                  type="text"
                  name="nombre"
                  id="nombre"
                  class="form-control"
                  placeholder="Nombre"
                  required
                >

                <label for="nombre">
                  Nombre
                </label>

              </div>

              <div class="input-group-text">
                <span class="bi bi-person-vcard"></span>
              </div>

            </div>

            <!-- APELLIDO PATERNO -->

            <div class="input-group mb-3">

              <div class="form-floating">

                <input
                  type="text"
                  name="apellido_paterno"
                  id="apellido_paterno"
                  class="form-control"
                  placeholder="Apellido paterno"
                  required
                >

                <label for="apellido_paterno">
                  Apellido paterno
                </label>

              </div>

              <div class="input-group-text">
                <span class="bi bi-person"></span>
              </div>

            </div>

            <!-- APELLIDO MATERNO -->

            <div class="input-group mb-3">

              <div class="form-floating">

                <input
                  type="text"
                  name="apellido_materno"
                  id="apellido_materno"
                  class="form-control"
                  placeholder="Apellido materno"
                >

                <label for="apellido_materno">
                  Apellido materno
                </label>

              </div>

              <div class="input-group-text">
                <span class="bi bi-person"></span>
              </div>

            </div>

            <!-- USUARIO -->

            <div class="input-group mb-3">

              <div class="form-floating">

                <input
                  type="text"
                  name="usuario"
                  id="usuario"
                  class="form-control"
                  placeholder="Usuario"
                  required
                >

                <label for="usuario">
                  Usuario
                </label>

              </div>

              <div class="input-group-text">
                <span class="bi bi-person"></span>
              </div>

            </div>

            <!-- CORREO -->

            <div class="input-group mb-3">

              <div class="form-floating">

                <input
                  type="email"
                  name="correo"
                  id="correo"
                  class="form-control"
                  placeholder="Correo"
                  required
                >

                <label for="correo">
                  Correo electrónico
                </label>

              </div>

              <div class="input-group-text">
                <span class="bi bi-envelope"></span>
              </div>

            </div>

            <!-- PASSWORD -->

            <div class="input-group mb-3">

                <div class="form-floating">

                    <input
                        type="password"
                        name="password"
                        id="password"
                        class="form-control"
                        placeholder="Contraseña"
                        required
                    >

                    <label for="password">
                        Contraseña
                    </label>

                </div>

                <button
                    type="button"
                    class="input-group-text btn btn-light"
                    onclick="mostrarPassword('password', this)"
                    aria-label="Mostrar contraseña"
                    title="Mostrar contraseña"
                >
                    <i class="bi bi-eye"></i>
                </button>

            </div>
            <!-- CONFIRMAR PASSWORD -->
            <div class="input-group mb-4">

                <div class="form-floating">

                    <input
                        type="password"
                        name="confirmar_password"
                        id="password_confirm"
                        class="form-control"
                        placeholder="Confirmar contraseña"
                        required
                    >

                    <label for="password_confirm">
                        Confirmar contraseña
                    </label>

                </div>

                <button
                    type="button"
                    class="input-group-text btn btn-light"
                    onclick="mostrarPassword('password_confirm', this)"
                    aria-label="Mostrar contraseña"
                    title="Mostrar contraseña"
                >
                    <i class="bi bi-eye"></i>
                </button>

            </div>

            <div class="d-grid">

              <button
                type="submit"
                class="btn btn-primary"
              >
                Crear cuenta
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>

    <!-- /.login-box -->

    <!--begin::Third Party Plugin(OverlayScrollbars)-->
    <script
      src="https://cdn.jsdelivr.net/npm/overlayscrollbars@2.11.0/browser/overlayscrollbars.browser.es6.min.js"
      crossorigin="anonymous"
    ></script>

    <!--begin::Required Plugin(popperjs for Bootstrap 5)-->
    <script
      src="https://cdn.jsdelivr.net/npm/@popperjs/core@2.11.8/dist/umd/popper.min.js"
      crossorigin="anonymous"
    ></script>

    <!--begin::Required Plugin(Bootstrap 5)-->
    <script
      src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/js/bootstrap.min.js"
      crossorigin="anonymous"
    ></script>

    <!--begin::Required Plugin(AdminLTE)-->
    <script src="<?= BASE_URL ?>js/adminlte.js"></script>

    <!--begin::OverlayScrollbars Configure-->
    <script>

      const SELECTOR_SIDEBAR_WRAPPER = '.sidebar-wrapper';

      const Default = {
        scrollbarTheme: 'os-theme-light',
        scrollbarAutoHide: 'leave',
        scrollbarClickScroll: true,
      };

      document.addEventListener('DOMContentLoaded', function () {

        const sidebarWrapper =
          document.querySelector(SELECTOR_SIDEBAR_WRAPPER);

        const isMobile = window.innerWidth <= 992;

        if (
          sidebarWrapper &&
          OverlayScrollbarsGlobal?.OverlayScrollbars !== undefined &&
          !isMobile
        ) {

          OverlayScrollbarsGlobal.OverlayScrollbars(
            sidebarWrapper,
            {
              scrollbars: {
                theme: Default.scrollbarTheme,
                autoHide: Default.scrollbarAutoHide,
                clickScroll: Default.scrollbarClickScroll,
              },
            }
          );

        }

      });

    </script>

    <!--begin::Color Mode Toggle-->
    <script>

      (() => {

        'use strict';

        const STORAGE_KEY = 'lte-theme';

        const getStoredTheme =
          () => localStorage.getItem(STORAGE_KEY);

        const setStoredTheme =
          (theme) => localStorage.setItem(STORAGE_KEY, theme);

        const prefersDark =
          () => globalThis.matchMedia(
            '(prefers-color-scheme: dark)'
          ).matches;

        const getPreferredTheme = () => {

          const stored = getStoredTheme();

          if (stored) {
            return stored;
          }

          return prefersDark()
            ? 'dark'
            : 'light';

        };

        const setTheme = (theme) => {

          const resolved =
            theme === 'auto'
              ? (prefersDark() ? 'dark' : 'light')
              : theme;

          document.documentElement.setAttribute(
            'data-bs-theme',
            resolved
          );

        };

        setTheme(getPreferredTheme());

        const showActiveTheme = (theme) => {

          document
            .querySelectorAll('[data-bs-theme-value]')
            .forEach((el) => {

              el.classList.remove('active');

              el.setAttribute(
                'aria-pressed',
                'false'
              );

              const check =
                el.querySelector('.bi-check-lg');

              if (check) {
                check.classList.add('d-none');
              }

            });

          const active =
            document.querySelector(
              `[data-bs-theme-value="${theme}"]`
            );

          if (active) {

            active.classList.add('active');

            active.setAttribute(
              'aria-pressed',
              'true'
            );

            const check =
              active.querySelector('.bi-check-lg');

            if (check) {
              check.classList.remove('d-none');
            }

          }

          document
            .querySelectorAll('[data-lte-theme-icon]')
            .forEach((icon) => {

              icon.classList.toggle(
                'd-none',
                icon.dataset.lteThemeIcon !== theme
              );

            });

        };

        globalThis
          .matchMedia('(prefers-color-scheme: dark)')
          .addEventListener(
            'change',
            () => {

              const stored = getStoredTheme();

              if (!stored || stored === 'auto') {
                setTheme(getPreferredTheme());
              }

            }
          );

        document.addEventListener(
          'DOMContentLoaded',
          () => {

            showActiveTheme(
              getPreferredTheme()
            );

            document
              .querySelectorAll('[data-bs-theme-value]')
              .forEach((toggle) => {

                toggle.addEventListener(
                  'click',
                  () => {

                    const theme =
                      toggle.getAttribute(
                        'data-bs-theme-value'
                      );

                    setStoredTheme(theme);

                    setTheme(theme);

                    showActiveTheme(theme);

                  }
                );

              });

          }
        );

      })();

    </script>

    <!-- JQUERY -->
    <script
      src="https://code.jquery.com/jquery-3.7.1.min.js"
    ></script>

    <!-- TOASTR JS -->
    <script
      src="https://cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/toastr.min.js"
    ></script>

    <script>
      <?= mostrar_mensaje() ?>
    </script>

    <!-- MOSTRAR / OCULTAR CONTRASEÑAS -->
    <script>

        function mostrarPassword(id, boton) {

            const input = document.getElementById(id);
            const icono = boton.querySelector('i');

            if (input.type === 'password') {

                input.type = 'text';

                icono.classList.remove('bi-eye');
                icono.classList.add('bi-eye-slash');

                boton.setAttribute('aria-label', 'Ocultar contraseña');
                boton.setAttribute('title', 'Ocultar contraseña');

            } else {

                input.type = 'password';

                icono.classList.remove('bi-eye-slash');
                icono.classList.add('bi-eye');

                boton.setAttribute('aria-label', 'Mostrar contraseña');
                boton.setAttribute('title', 'Mostrar contraseña');

            }

        }

    </script>

    <!-- VALIDACIÓN DE CORREO EN TIEMPO REAL -->
    <script>
        document.addEventListener('DOMContentLoaded', () => {

            const formulario = document.getElementById('formRegistro');
            const correo = document.getElementById('correo');

            const dominiosPermitidos = [
                'gmail.com',
                'pandasoft.com.mx'
            ];

            // Crear elemento para mostrar el estado
            const mensajeCorreo = document.createElement('small');

            mensajeCorreo.className = 'd-block mt-1';
            mensajeCorreo.id = 'mensajeCorreo';

            correo.closest('.input-group').after(mensajeCorreo);

            function validarCorreo() {

                const valor = correo.value.trim().toLowerCase();

                mensajeCorreo.textContent = '';
                mensajeCorreo.className = 'd-block mt-1';

                correo.classList.remove('is-valid', 'is-invalid');
                correo.setCustomValidity('');

                if (valor === '') {
                    return false;
                }

                // Esperar a que el usuario escriba el dominio
                if (!valor.includes('@')) {
                    mensajeCorreo.textContent = 'Escribe tu dirección de correo electrónico.';
                    mensajeCorreo.classList.add('text-muted');
                    return false;
                }

                const partes = valor.split('@');

                // Validar que exista una sola arroba
                if (partes.length !== 2 || partes[0] === '') {
                    mensajeCorreo.textContent = 'El formato del correo no es válido.';
                    mensajeCorreo.classList.add('text-danger');
                    correo.classList.add('is-invalid');
                    return false;
                }

                const dominio = partes[1];

                // Si todavía no termina de escribir el dominio
                if (dominio === '') {
                    mensajeCorreo.textContent = 'Escribe el dominio del correo.';
                    mensajeCorreo.classList.add('text-muted');
                    return false;
                }

                // Comprobar si coincide con alguno de los dominios permitidos
                const dominioValido = dominiosPermitidos.includes(dominio);

                if (!dominioValido) {

                    const coincideParcialmente = dominiosPermitidos.some(
                        permitido => permitido.startsWith(dominio)
                    );

                    if (coincideParcialmente) {
                        mensajeCorreo.textContent = 'Dominio incompleto...';
                        mensajeCorreo.classList.add('text-muted');
                        return false;
                    }

                    mensajeCorreo.textContent =
                        'Solo se permiten correos @pandasoft.com.mx o @gmail.com';

                    mensajeCorreo.classList.add('text-danger');
                    correo.classList.add('is-invalid');

                    correo.setCustomValidity(
                        'Solo se permiten correos @pandasoft.com.mx o @gmail.com'
                    );

                    return false;
                }

                // Validar formato completo
                if (!correo.checkValidity()) {

                    mensajeCorreo.textContent = 'La dirección de correo no tiene un formato válido.';
                    mensajeCorreo.classList.add('text-danger');
                    correo.classList.add('is-invalid');

                    return false;
                }

                mensajeCorreo.textContent = 'Correo electrónico válido.';
                mensajeCorreo.classList.add('text-success');
                correo.classList.add('is-valid');

                return true;
            }

            // Validar mientras escribe
            correo.addEventListener('input', validarCorreo);

            // Validar antes de enviar
            formulario.addEventListener('submit', (evento) => {

                if (!validarCorreo()) {
                    evento.preventDefault();
                    correo.reportValidity();
                }

            });

        });
    </script>

  </body>
  <!--end::Body-->
</html>