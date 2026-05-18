export class AuthModelo {
    constructor() {
        // Inicializar usuarios en localStorage para simular persistencia estática
        const guardados = localStorage.getItem("banco360_usuarios");
        this.usuarios = guardados ? JSON.parse(guardados) : {
            "admin": { clave: "123456", pregunta: "1", respuesta: "bobby" },
            "V-12345678": { clave: "654321", pregunta: "2", respuesta: "caracas" }
        };
        
        // Catálogo estático de 5 opciones de seguridad
        this.preguntasTexto = {
            "1": "¿Cuál es el nombre de tu primera mascota?",
            "2": "¿En qué ciudad nació tu madre?",
            "3": "¿Cuál fue tu escuela primaria?",
            "4": "¿Cuál es tu color favorito de la infancia?",
            "5": "¿Cuál era la marca de tu primer vehículo/carro?"
        };
    }

    esClaveValida(clave) {
        // Validación de canal bancario: solo números y mínimo 6 dígitos
        return /^\d{6,}$/.test(clave);
    }

    verificarCredenciales(usuario, clave) {
        const u = this.usuarios[usuario];
        return u && u.clave === clave;
    }

    registrarUsuarioCompleto(usuario, clave, preguntaId, respuesta) {
        this.usuarios[usuario] = {
            clave: clave,
            pregunta: preguntaId,
            respuesta: respuesta.trim().toLowerCase()
        };
        localStorage.setItem("banco360_usuarios", JSON.stringify(this.usuarios));
        return true;
    }

    obtenerPreguntaUsuario(usuario) {
        const u = this.usuarios[usuario];
        if (!u) return null;
        return this.preguntasTexto[u.pregunta] || "Pregunta de seguridad";
    }

    validarRespuestaRecuperacion(usuario, respuesta) {
        const u = this.usuarios[usuario];
        return u && u.respuesta === respuesta.trim().toLowerCase();
    }

    actualizarClaveRecuperada(usuario, nuevaClave) {
        if (this.usuarios[usuario]) {
            this.usuarios[usuario].clave = nuevaClave;
            localStorage.setItem("banco360_usuarios", JSON.stringify(this.usuarios));
            return true;
        }
        return false;
    }
}

/**
 * Sistema global de notificaciones Toast
 */
export function mostrarToast(message, variant = "ok") {
    const region = document.getElementById("toast-region");
    if (!region) return;
    
    const el = document.createElement("div");
    el.className = `toast toast--${variant}`;
    el.setAttribute("role", "status");
    el.innerHTML = variant === 'ok' 
        ? `<i class='bx bx-check-circle'></i> <span>${message}</span>` 
        : `<i class='bx bx-error-circle'></i> <span>${message}</span>`;
        
    region.appendChild(el);
    
    void el.offsetWidth; // Forzar reflow animado
    el.classList.add("toast--in");
    
    setTimeout(() => {
        el.classList.remove("toast--in");
        el.classList.add("toast--out");
        el.addEventListener("transitionend", () => el.remove(), { once: true });
    }, 4000);
}