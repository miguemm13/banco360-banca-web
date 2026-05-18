export class DashboardControlador {
    constructor(modelo, vista) {
        this.modelo = modelo;
        this.vista = vista;
    }

    // El punto de entrada principal. Configura todo cuando carga la página.
    init() {
        this.configurarNavegacion();
        this.configurarComponentesDashboard();
        this.configurarFiltrosHistorial();
        this.configurarFormulariosOperaciones();
        this.configurarFormularioPerfil();
        this.configurarTema();

        // Pinta todo por primera vez en la pantalla
        this.actualizarTodaLaInterfaz();
        this.verificarAperturaDetallePendiente();
    }

    // 1. Conecta los botones del menú lateral para que te lleven a otras páginas
    configurarNavegacion() {
        document.querySelectorAll("[data-nav]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.preventDefault();
                const destino = btn.getAttribute("data-nav");
                const pages = {
                    'landing': 'index.html',
                    'historial': 'historial.html',
                    'perfil': 'perfil.html',
                    'transferencia': 'transferencia.html',
                    'pagomovil': 'pagomovil.html',
                    'deposito': 'deposito.html'
                };

                // Si el destino es válido, redirigimos con un efecto SPA
                if (pages[destino]) {
                    document.body.style.transition = "opacity 0.25s ease-out";
                    document.body.style.opacity = "0";
                    setTimeout(() => {
                        window.location.href = pages[destino];
                    }, 250);
                }
            });
        });

        // Botón especial para regresar de los detalles al historial normal
        const btnRegresar = document.getElementById("btn-back-to-historial");
        if (btnRegresar) {
            btnRegresar.addEventListener("click", () => {
                this.vista.mostrarVistaDetalle(false);
            });
        }

        // Botón para salir de la cuenta de forma segura
        const btnLogout = document.getElementById("btn-logout");
        if (btnLogout) {
            btnLogout.addEventListener("click", () => {
                window.location.href = "logout.html";
            });
        }
    }

    // 2. Configura los botoncitos que no son páginas, como el ojo de ocultar saldo
    configurarComponentesDashboard() {
        const btnToggleSaldo = document.getElementById("toggle-balance");
        if (btnToggleSaldo) {
            btnToggleSaldo.addEventListener("click", () => {
                this.vista.alternarVisibilidadSaldo();
            });
        }
    }

    // 3. Activa los botones para filtrar el historial (Entradas, Salidas, Todos)
    configurarFiltrosHistorial() {
        document.querySelectorAll("[data-filter]").forEach(btn => {
            btn.addEventListener("click", () => {
                // Le quitamos el estado activo a todos los botones primero
                document.querySelectorAll("[data-filter]").forEach(b => b.classList.remove("is-active"));
                // Se lo ponemos solo al que acaban de hacer clic
                btn.classList.add("is-active");

                // Actualizamos el modelo y mandamos a redibujar la tabla grande
                const filtro = btn.getAttribute("data-filter");
                this.modelo.setFiltro(filtro);
                this.vista.renderizarHistorialCompleto((id) => this.manejarClickFilaTransaccion(id));
            });
        });
    }

    // 4. Configura todo lo que tiene que ver con meter datos en los formularios (transferencias, etc.)
    configurarFormulariosOperaciones() {
        // --- Formulario de Transferencias ---
        const formTransferencia = document.getElementById("form-transferencia");
        if (formTransferencia) {
            formTransferencia.addEventListener("submit", (e) => {
                e.preventDefault();
                const banco = document.getElementById("tx-banco").value;
                const cuenta = document.getElementById("tx-cuenta").value.trim();
                const cedula = document.getElementById("tx-cedula").value.trim();
                const monto = parseFloat(document.getElementById("tx-monto").value);
                const concepto = document.getElementById("tx-concepto").value.trim() || "Transferencia enviada";

                // Verificamos que no intenten enviar datos vacíos o negativos
                if (!cuenta || !cedula || isNaN(monto) || monto <= 0) {
                    this.vista.mostrarToast("Por favor, rellene todos los campos con valores válidos.", "error");
                    return;
                }

                // Guardamos la transferencia y regresamos al inicio tras 1.5s
                this.modelo.registrarTransaccion(`Trf a ${cedula} — ${banco}`, "out", monto, "Banca en Línea");
                this.vista.mostrarToast(`Transferencia enviada con éxito por ${this.modelo.fmtBs(monto)}`, "success");
                formTransferencia.reset();
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1500);
            });
        }

        // --- Formulario de Pago Móvil ---
        const formPagoMovil = document.getElementById("form-pagomovil");
        if (formPagoMovil) {
            formPagoMovil.addEventListener("submit", (e) => {
                e.preventDefault();
                const banco = document.getElementById("pm-banco").value;
                const telefono = document.getElementById("pm-telefono").value.trim();
                const cedula = document.getElementById("pm-cedula").value.trim();
                const monto = parseFloat(document.getElementById("pm-monto").value);

                if (!telefono || !cedula || isNaN(monto) || monto <= 0) {
                    this.vista.mostrarToast("Por favor, ingrese un número, cédula y monto válido.", "error");
                    return;
                }

                this.modelo.registrarTransaccion(`Pago Móvil enviado al ${telefono} (${banco})`, "out", monto, "Red Móvil P2P");
                this.vista.mostrarToast("Pago Móvil procesado en tiempo real.", "success");
                formPagoMovil.reset();
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1500);
            });
        }

        // --- Formulario de Depósitos (Simulación) ---
        const formDeposito = document.getElementById("form-deposito");
        if (formDeposito) {
            formDeposito.addEventListener("submit", (e) => {
                e.preventDefault();
                const monto = parseFloat(document.getElementById("dep-monto").value);
                const canal = document.getElementById("dep-canal").value;

                if (isNaN(monto) || monto <= 0) {
                    this.vista.mostrarToast("El monto a depositar debe ser mayor a 0.", "error");
                    return;
                }

                // Registramos el depósito real
                this.modelo.registrarTransaccion(`Depósito vía ${canal}`, "in", monto, canal);
                this.vista.mostrarToast(`Fondos acreditados: +${this.modelo.fmtBs(monto)}`, "success");
                formDeposito.reset();
                setTimeout(() => {
                    window.location.href = "index.html";
                }, 1500);
            });
        }
    }

    // 5. Módulo del perfil de usuario (Cambio de contraseñas y preguntas secretas)
    configurarFormularioPerfil() {
        // --- Formulario para cambiar la Pregunta de Seguridad ---
        const formPregunta = document.getElementById("form-perfil-pregunta");
        if (formPregunta) {
            formPregunta.addEventListener("submit", (e) => {
                e.preventDefault();
                const pregunta = document.getElementById("perfil-pregunta").value;
                const respuesta = document.getElementById("perfil-respuesta").value.trim();

                if (!pregunta) {
                    this.vista.mostrarToast("Debe seleccionar una pregunta de seguridad.", "error");
                    return;
                }

                const actualizado = this.modelo.actualizarPreguntaSeguridad(pregunta, respuesta);
                if (actualizado) {
                    this.vista.mostrarToast("Tu pregunta de seguridad ha sido actualizada.", "success");
                    formPregunta.reset();
                } else {
                    this.vista.mostrarToast("Error crítico: No se encontró la sesión del usuario.", "error");
                }
            });
        }

        // --- Formulario para cambiar la Contraseña ---
        const formClave = document.getElementById("form-perfil-clave");
        if (formClave) {
            formClave.addEventListener("submit", (e) => {
                e.preventDefault();
                const clave1 = document.getElementById("perfil-clave").value;
                const clave2 = document.getElementById("perfil-clave-confirmar").value;

                // Validación de que sean puros números
                const regexNumerica = /^[0-9]+$/;
                if (!regexNumerica.test(clave1)) {
                    this.vista.mostrarToast("La contraseña debe contener únicamente números.", "error");
                    return;
                }

                if (clave1.length < 6) {
                    this.vista.mostrarToast("La contraseña debe tener al menos 6 caracteres.", "error");
                    return;
                }

                // Asegurarnos de que no escribió mal la confirmación
                if (clave1 !== clave2) {
                    this.vista.mostrarToast("Las contraseñas numéricas no coinciden.", "error");
                    return;
                }

                const actualizado = this.modelo.actualizarClaveUsuario(clave1);
                if (actualizado) {
                    this.vista.mostrarToast("Tu contraseña ha sido actualizada con éxito.", "success");
                    formClave.reset();
                } else {
                    this.vista.mostrarToast("Error crítico: No se encontró la sesión del usuario.", "error");
                }
            });
        }
    }

    // Sistema que hace que el botón de Modo Claro / Modo Oscuro funcione en todas partes
    configurarTema() {
        const btnTheme = document.getElementById("btn-theme-toggle");
        if (!btnTheme) return;

        const iconTheme = btnTheme.querySelector("i");
        const textTheme = btnTheme.querySelector("span");

        // Cambia la apariencia del botón dependiendo del modo actual
        const updateThemeUI = () => {
            const isLight = document.documentElement.getAttribute("data-theme") === "light";
            if (iconTheme) iconTheme.className = isLight ? "bx bx-moon" : "bx bx-sun";
            if (textTheme) textTheme.textContent = isLight ? "Modo oscuro" : "Modo claro";
        };

        updateThemeUI();

        // Al darle clic, lo cambiamos, lo guardamos en localStorage y actualizamos el icono
        btnTheme.addEventListener("click", () => {
            const isLight = document.documentElement.getAttribute("data-theme") === "light";
            const newTheme = isLight ? "dark" : "light";
            document.documentElement.setAttribute("data-theme", newTheme);
            localStorage.setItem("banco360_theme", newTheme);
            updateThemeUI();
        });
    }

    // Esta función intercepta cuando haces clic en una fila de la tabla para abrir los detalles
    manejarClickFilaTransaccion(id) {
        // Si la persona le dio clic desde el resumen inicial, guardamos a dónde quería ir y la redirigimos
        const esHistorial = window.location.pathname.includes("historial");
        if (!esHistorial) {
            localStorage.setItem("banco360_ver_detalle", id);
            window.location.href = "historial.html";
            return;
        }

        // Si ya estamos en el historial, simplemente dibujamos la ficha y la mostramos
        this.vista.renderizarDetalleTransaccion(id);
        this.vista.mostrarVistaDetalle(true);
    }

    // Se dispara apenas carga el historial para saber si alguien vino del resumen buscando un detalle
    verificarAperturaDetallePendiente() {
        const idPendiente = localStorage.getItem("banco360_ver_detalle");
        if (idPendiente && window.location.pathname.includes("historial")) {
            localStorage.removeItem("banco360_ver_detalle");
            this.manejarClickFilaTransaccion(idPendiente);
        }
    }

    // Sincroniza todas las partes de la pantalla al mismo tiempo para que los datos nunca mientan
    actualizarTodaLaInterfaz() {
        this.vista.renderizarSaldo();
        this.vista.renderizarMiniHistorial((id) => this.manejarClickFilaTransaccion(id));
        this.vista.renderizarHistorialCompleto((id) => this.manejarClickFilaTransaccion(id));
        this.vista.renderizarPerfilUsuario();
    }
}