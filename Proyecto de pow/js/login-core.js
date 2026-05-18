import { AuthModelo, mostrarToast } from './auth-modelo.js';

document.addEventListener("DOMContentLoaded", () => {
    const modelo = new AuthModelo();
    const form = document.getElementById("form-login");

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const user = document.getElementById("login-user").value.trim();
        const pass = document.getElementById("login-pass").value;
        const btnSubmit = form.querySelector('button[type="submit"]');

        if (!user || !pass) {
            mostrarToast("Rellene todos los campos requeridos.", "err");
            return;
        }

        if (modelo.verificarCredentials(user, pass)) {
            // Animación de carga y redirección exitosa al Dashboard principal
            btnSubmit.innerHTML = '<i class="bx bx-loader-alt bx-spin"></i> Accediendo...';
            btnSubmit.disabled = true;
            mostrarToast("Credenciales correctas. Abriendo canal seguro...", "ok");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1200);
        } else {
            mostrarToast("Usuario o contraseña incorrectos.", "err");
        }
    });
});