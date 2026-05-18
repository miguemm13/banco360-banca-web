import { AuthModelo, mostrarToast } from './auth-modelo.js';

document.addEventListener("DOMContentLoaded", () => {
    const modelo = new AuthModelo();

    let tempUsuario = "";
    let tempClave = "";

    const step1 = document.getElementById("step-register-1");
    const step2 = document.getElementById("step-register-2");
    const form1 = document.getElementById("form-register-1");
    const form2 = document.getElementById("form-register-2");

    form1.addEventListener("submit", (e) => {
        e.preventDefault();

        const user = document.getElementById("reg-user").value.trim();
        const pass = document.getElementById("reg-pass").value;
        const confirm = document.getElementById("reg-confirm").value;

        if (!user || !pass || !confirm) {
            mostrarToast("Por favor complete todos los datos del formulario.", "err");
            return;
        }

        if (!modelo.esClaveValida(pass)) {
            mostrarToast("La contraseña debe ser exclusivamente numérica y de mínimo 6 caracteres.", "err");
            return;
        }

        if (pass !== confirm) {
            mostrarToast("La confirmación de la contraseña no coincide.", "err");
            return;
        }

        tempUsuario = user;
        tempClave = pass;

        step1.style.display = "none";
        step2.style.display = "block";
        mostrarToast("Paso 1 completado. Defina su método de recuperación.", "ok");
    });

    form2.addEventListener("submit", (e) => {
        e.preventDefault();

        const questionId = document.getElementById("setup-question").value;
        const answer = document.getElementById("setup-answer").value.trim();

        if (!answer) {
            mostrarToast("Debe escribir una respuesta obligatoria.", "err");
            return;
        }

        modelo.registrarUsuarioCompleto(tempUsuario, tempClave, questionId, answer);
        mostrarToast("Usuario creado con éxito. Redirigiendo al Login...", "ok");

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1500);
    });
});