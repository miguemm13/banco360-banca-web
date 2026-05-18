export class LoginControlador {
    constructor(modelo, vista) {
        this.modelo = modelo;
        this.vista = vista;

        // Estado del flujo de recuperación de contraseña
        this.usuarioEnRecuperacion = null;
        this.pasoRecuperacion = 1; // 1: Verificar usuario, 2: Responder desafío, 3: Reestablecer clave
    }

    init() {
        this.configurarBotonesNavegacion();
        this.configurarFormularioLogin();
        this.configurarFormularioRegistro();
        this.configurarPreguntasSeguridad();
        this.configurarFormularioRecuperacion();
    }

    configurarBotonesNavegacion() {
        // Enlaces de salto entre pantallas usando la abstracción de la Vista
        document.getElementById("btn-to-register").addEventListener("click", () => this.vista.switchView("register"));
        document.getElementById("btn-reg-to-login").addEventListener("click", () => this.vista.switchView("login"));
        document.getElementById("btn-to-recovery").addEventListener("click", () => {
            this.reiniciarFlujoRecuperacion();
            this.vista.switchView("recovery");
        });
        document.getElementById("btn-rec-to-login").addEventListener("click", () => {
            this.reiniciarFlujoRecuperacion();
            this.vista.switchView("login");
        });
    }

    configurarFormularioLogin() {
        const form = document.getElementById("form-login");
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const user = document.getElementById("login-user").value.trim();
            const pass = document.getElementById("login-pass").value;

            if (!user || !pass) {
                this.vista.showToast("Por favor introduzca sus credenciales completas.", "err");
                return;
            }

            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Validando...";
            submitBtn.disabled = true;

            setTimeout(() => {
                // Validación contra la capa de persistencia estática (modelo)
                if (this.modelo.verificarCredenciales(user, pass)) {
                    localStorage.setItem("banco360_usuario_activo", user);
                    this.vista.showToast("Autenticación exitosa. Cargando banca en línea...", "ok");
                    submitBtn.innerHTML = "<i class='bx bx-check'></i> Exitoso";
                    setTimeout(() => {
                        window.location.href = "index.html"; // Redirección al Home de operaciones
                    }, 1200);
                } else {
                    this.vista.showToast("Usuario o contraseña incorrectos.", "err");
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }
            }, 2000); // 2 segundos de simulación de carga
        });
    }

    configurarFormularioRegistro() {
        const form = document.getElementById("form-registro");
        if (!form) return;
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const user = document.getElementById("reg-user").value.trim();
            const pass = document.getElementById("reg-pass").value;
            const confirm = document.getElementById("reg-confirm").value;

            if (!user || !pass || !confirm) {
                this.vista.showToast("Todos los campos de registro son obligatorios.", "err");
                return;
            }

            // Regla estricta de canal bancario: contraseñas únicamente numéricas de al menos 6 dígitos
            if (!this.modelo.esClaveValida(pass)) {
                this.vista.showToast("La contraseña debe constar exclusivamente de números (mínimo 6 dígitos).", "err");
                return;
            }

            if (pass !== confirm) {
                this.vista.showToast("Las contraseñas no coinciden.", "err");
                return;
            }

            // Almacenar temporalmente los datos en el modelo y saltar al Paso 2
            this.modelo.registrarUsuarioPaso1(user, pass);
            this.vista.showToast("Paso 1 completado. Configure su método de recuperación.", "ok");
            this.vista.switchView("security");
        });
    }

    configurarPreguntasSeguridad() {
        const form = document.getElementById("form-security");
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const questionId = document.getElementById("setup-question").value;
            const answer = document.getElementById("setup-answer").value.trim();

            if (!questionId || !answer) {
                this.vista.showToast("Debe seleccionar una pregunta y proveer una respuesta.", "err");
                return;
            }

            // Confirmar persistencia completa en localStorage
            const exito = this.modelo.guardarPreguntaSeguridad(questionId, answer);
            if (exito) {
                this.vista.showToast("Usuario registrado con éxito. Ya puede iniciar sesión.", "ok");
                form.reset();
                const formReg = document.getElementById("form-registro");
                if (formReg) formReg.reset();
                setTimeout(() => this.vista.switchView("login"), 1500);
            } else {
                this.vista.showToast("Error de flujo en el registro. Reinicie el proceso.", "err");
                this.vista.switchView("register");
            }
        });
    }

    configurarFormularioRecuperacion() {
        const form = document.getElementById("form-recovery");
        const btnSubmit = document.getElementById("btn-submit-recovery");

        const userBlock = document.getElementById("recovery-user-block");
        const questionBlock = document.getElementById("recovery-question-block");
        const passBlock = document.getElementById("recovery-new-pass-block");
        const lblQuestion = document.getElementById("lbl-recovery-question");

        form.addEventListener("submit", (e) => {
            e.preventDefault();

            // PASO 1: LOCALIZAR EL USUARIO REGISTRADO
            if (this.pasoRecuperacion === 1) {
                const user = document.getElementById("rec-user").value.trim();
                const pregunta = this.modelo.obtenerPreguntaUsuario(user);

                if (pregunta) {
                    this.usuarioEnRecuperacion = user;
                    lblQuestion.textContent = pregunta;

                    // Transición de interfaz interna
                    questionBlock.hidden = false;
                    document.getElementById("rec-user").disabled = true;
                    btnSubmit.textContent = "Verificar Respuesta";
                    this.pasoRecuperacion = 2;
                    this.vista.showToast("Usuario validado. Responda al desafío.", "ok");
                } else {
                    this.vista.showToast("El usuario ingresado no existe en nuestros registros.", "err");
                }
                return;
            }

            // PASO 2: COMPROBACIÓN DE RESPUESTA SECRETA
            if (this.pasoRecuperacion === 2) {
                const answer = document.getElementById("rec-answer").value;

                if (this.modelo.validarRespuestaRecuperacion(this.usuarioEnRecuperacion, answer)) {
                    // Transición al formulario de cambio de clave
                    document.getElementById("recovery-title").textContent = "Nueva Contraseña";
                    document.getElementById("recovery-subtitle").textContent = "Establezca sus nuevos accesos numéricos.";

                    questionBlock.hidden = true;
                    userBlock.hidden = true;
                    passBlock.hidden = false;
                    btnSubmit.textContent = "Reestablecer Acceso";
                    this.pasoRecuperacion = 3;
                    this.vista.showToast("Validación correcta. Ingrese su nueva contraseña.", "ok");
                } else {
                    this.vista.showToast("La respuesta de seguridad es incorrecta.", "err");
                }
                return;
            }

            // PASO 3: APLICACIÓN DE LA NUEVA CONTRASEÑA BANCARIA
            if (this.pasoRecuperacion === 3) {
                const newPass = document.getElementById("rec-new-pass").value;
                const confirmPass = document.getElementById("rec-confirm-pass").value;

                if (!newPass || !confirmPass) {
                    this.vista.showToast("Por favor rellene ambos campos de contraseña.", "err");
                    return;
                }

                if (!this.modelo.esClaveValida(newPass)) {
                    this.vista.showToast("La clave debe contener únicamente números (mínimo 6 dígitos).", "err");
                    return;
                }

                if (newPass !== confirmPass) {
                    this.vista.showToast("Las contraseñas ingresadas no coinciden.", "err");
                    return;
                }

                // Guardar de forma definitiva en el almacén local
                this.modelo.actualizarClaveRecuperada(this.usuarioEnRecuperacion, newPass);
                this.vista.showToast("Contraseña restablecida con éxito. Redirigiendo...", "ok");

                setTimeout(() => {
                    this.reiniciarFlujoRecuperacion();
                    this.vista.switchView("login");
                }, 1500);
            }
        });
    }

    reiniciarFlujoRecuperacion() {
        this.usuarioEnRecuperacion = null;
        this.pasoRecuperacion = 1;

        // Reset de textos del encabezado
        document.getElementById("recovery-title").textContent = "Recuperación";
        document.getElementById("recovery-subtitle").textContent = "Siga las verificaciones de seguridad del canal.";

        // Restaurar inputs y bloques
        const inputUser = document.getElementById("rec-user");
        if (inputUser) {
            inputUser.disabled = false;
            inputUser.value = "";
        }

        const formRec = document.getElementById("form-recovery");
        if (formRec) formRec.reset();

        const btnSubmit = document.getElementById("btn-submit-recovery");
        if (btnSubmit) btnSubmit.textContent = "Verificar Usuario";

        // Visibilidades de bloques
        document.getElementById("recovery-user-block").hidden = false;
        document.getElementById("recovery-question-block").hidden = true;
        document.getElementById("recovery-new-pass-block").hidden = true;
    }
}