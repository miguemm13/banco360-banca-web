// js/modelo.js

// Capa de Datos del Login y Registro de Seguridad
export class LoginModelo {
    constructor() {
        // Inicializar usuarios en localStorage para simular persistencia estática
        const guardados = localStorage.getItem("banco360_usuarios");
        this.usuarios = guardados ? JSON.parse(guardados) : {
            "admin": { clave: "123456", pregunta: "1", respuesta: "bobby" },
            "V-12345678": { clave: "654321", pregunta: "2", respuesta: "caracas" }
        };
        
        // Catálogo estático de opciones de seguridad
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

    // MÉTODO DE VALIDACIÓN CRUCIAL PARA EL INICIO DE SESIÓN
    verificarCredenciales(usuario, clave) {
        const u = this.usuarios[usuario];
        // Compara si el usuario existe y si la clave guardada coincide exactamente
        return u && u.clave === clave;
    }

    registrarUsuarioPaso1(usuario, clave) {
        this.usuarioTemp = usuario;
        this.claveTemp = clave;
    }

    guardarPreguntaSeguridad(preguntaId, respuesta) {
        if (!this.usuarioTemp || !this.claveTemp) return false;
        
        this.usuarios[this.usuarioTemp] = {
            clave: this.claveTemp,
            pregunta: preguntaId,
            respuesta: respuesta.trim().toLowerCase()
        };
        
        localStorage.setItem("banco360_usuarios", JSON.stringify(this.usuarios));
        
        // Limpiar temporales
        this.usuarioTemp = null;
        this.claveTemp = null;
        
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