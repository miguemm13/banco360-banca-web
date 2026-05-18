import { AuthModelo, mostrarToast } from './auth-modelo.js';

document.addEventListener("DOMContentLoaded", () => {
    const modelo = new AuthModelo();

    let pasoActual = 1; // 1: Usuario, 2: Pregunta, 3: Nueva Clave + Confirmación
    let usuarioValidado = "";

    const form = document.getElementById("form-recovery");
    const btnSubmit = document.getElementById("btn-submit-recovery");

    const blockUser = document.getElementById("block-recovery-user");
    const blockQuestion = document.getElementById("block-recovery-question");
    const blockPass = document.getElementById("block-recovery-pass");
    const lblQuestion = document.getElementById("lbl-recovery-question");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // PASO 1: LOCALIZAR USUARIO ESTÁTICO
        if (pasoActual === 1) {
            const user = document.getElementById("rec-user").value.trim();
            const preguntaEncontrada = modelo.obtenerPreguntaUsuario(user);

            if (preguntaEncontrada) {
                usuarioValidado = user;
                lblQuestion.textContent = preguntaEncontrada;

                blockQuestion.style.display = "flex";
                document.getElementById("rec-user").disabled = true;
                btnSubmit.textContent = "Verificar Respuesta";
                pasoActual = 2;
                mostrarToast("Usuario encontrado. Responda la pregunta configurada.", "ok");
            } else {
                mostrarToast("El usuario o cédula no coincide con nuestros registros.", "err");
            }
            return;
        }

        // PASO 2: VERIFICAR RESPUESTA SECRETA
        if (pasoActual === 2) {
            const answer = document.getElementById("rec-answer").value;

            if (modelo.validarRespuestaRecuperacion(usuarioValidado, answer)) {
                blockPass.style.display = "flex"; // Abre el sub-bloque con ambos campos de clave
                document.getElementById("rec-answer").disabled = true;
                btnSubmit.textContent = "Reestablecer Credenciales";
                pasoActual = 3;
                mostrarToast("Validación exitosa. Establezca su nueva contraseña.", "ok");
            } else {
                mostrarToast("La respuesta ingresada es incorrecta.", "err");
            }
            return;
        }

        // PASO 3: VALIDACIÓN DOBLE DE NUEVA CONTRASEÑA
        if (pasoActual === 3) {
            const newPass = document.getElementById("rec-new-pass").value;
            const confirmPass = document.getElementById("rec-confirm-pass").value;

            if (!newPass || !confirmPass) {
                mostrarToast("Debe rellenar ambos campos de contraseña.", "err");
                return;
            }

            if (!modelo.esClaveValida(newPass)) {
                mostrarToast("La clave debe constar únicamente de números (mínimo 6 dígitos).", "err");
                return;
            }

            // Validación crucial de concordancia
            if (newPass !== confirmPass) {
                mostrarToast("Las contraseñas ingresadas no coinciden. Verifique.", "err");
                return;
            }

            // Guardar cambios estáticos de forma definitiva
            modelo.actualizarClaveRecuperada(usuarioValidado, newPass);
            mostrarToast("Contraseña restablecida con éxito. Redirigiendo...", "ok");

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
        }
    });
});