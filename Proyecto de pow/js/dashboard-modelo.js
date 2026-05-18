export class DashboardModelo {
    constructor() {
        // Buscamos si ya hay transacciones guardadas en la memoria del navegador, 
        // si no, cargamos unas de prueba por defecto.
        const guardados = localStorage.getItem("banco360_movimientos");
        this.movimientos = guardados ? JSON.parse(guardados) : [
            {
                id: "TX-2026-001",
                fecha: "2026-04-01",
                concepto: "Saldo inicial — apertura cuenta corriente",
                tipo: "in",
                importe: 25000.00,
                referencia: "REF-APR-10001",
                canal: "Oficina principal",
                estado: "Liquidado",
            },
            {
                id: "TX-2026-002",
                fecha: "2026-05-02",
                concepto: "Cashback promoción Banco 360",
                tipo: "in",
                importe: 45.25,
                referencia: "REF-CBK-11880",
                canal: "Promoción",
                estado: "Liquidado",
            },
            {
                id: "TX-2026-003",
                fecha: "2026-05-04",
                concepto: "Débito automático — Servicios",
                tipo: "out",
                importe: -189.90,
                referencia: "REF-SRV-22011",
                canal: "Débito automático",
                estado: "Liquidado",
            }
        ];
        // Por defecto mostramos todas las transacciones
        this.filtroActual = "all";
    }

    // Suma todos los importes para saber cuánto dinero tiene el usuario ahora mismo
    obtenerSaldoActual() {
        return this.movimientos.reduce((total, mov) => total + mov.importe, 0);
    }

    // Le da formato de moneda a los números 
    fmtBs(monto) {
        return `Bs. ${new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.abs(monto))}`;
    }

    // Convierte la fecha rara que escupe Javascript a algo más legible (ej. 01 abr. 2026)
    fmtFecha(isoString) {
        return new Intl.DateTimeFormat("es-VE", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${isoString}T12:00:00`));
    }

    // Genera un código de referencia aleatorio para simular la realidad
    generarReferencia(prefijo = "REF") {
        return `${prefijo}-${Math.floor(Math.random() * 900000) + 100000}`;
    }

    // Guarda una nueva transacción en el arreglo y actualiza el localStorage
    registrarTransaccion(concepto, tipo, importe, canal) {
        const nuevoMov = {
            id: `TX-2026-${Math.floor(Math.random() * 900) + 100}`,
            fecha: new Date().toISOString().slice(0, 10),
            referencia: this.generarReferencia("OP"),
            concepto: concepto,
            tipo: tipo, // Puede ser 'in' (entrada) u 'out' (salida)
            // Aseguramos que si es salida sea negativo
            importe: tipo === "out" ? -Math.abs(importe) : Math.abs(importe),
            canal: canal,
            estado: "Liquidado"
        };

        // Lo metemos al inicio del arreglo para que salga primero
        this.movimientos.unshift(nuevoMov);
        localStorage.setItem("banco360_movimientos", JSON.stringify(this.movimientos));
        return nuevoMov;
    }

    // Agarra nada más los últimos 3 para el dashboard
    obtenerUltimosMovimientos() {
        return this.movimientos.slice(0, 3);
    }

    // Devuelve los movimientos filtrados según lo que haya elegido el usuario
    obtenerMovimientosFiltrados() {
        if (this.filtroActual === "in") return this.movimientos.filter(m => m.tipo === "in");
        if (this.filtroActual === "out") return this.movimientos.filter(m => m.tipo === "out");
        return [...this.movimientos];
    }

    // Cambia el filtro activo
    setFiltro(nuevoFiltro) {
        this.filtroActual = nuevoFiltro;
    }

    // --- MÉTODOS DEL PERFIL ---

    // Busca quién inició sesión
    obtenerUsuarioActivo() {
        return localStorage.getItem("banco360_usuario_activo") || "Invitado / Desconocido";
    }

    // Actualiza  la pregunta secreta en la base de datos falsa
    actualizarPreguntaSeguridad(nuevaPregunta, nuevaRespuesta) {
        const usuarioActivo = this.obtenerUsuarioActivo();
        let usuarios = JSON.parse(localStorage.getItem("banco360_usuarios") || "{}");

        if (usuarios[usuarioActivo]) {
            usuarios[usuarioActivo].pregunta = nuevaPregunta;
            usuarios[usuarioActivo].respuesta = nuevaRespuesta.trim().toLowerCase();
            localStorage.setItem("banco360_usuarios", JSON.stringify(usuarios));
            return true;
        }
        return false;
    }

    // Actualiza la contraseña numérica
    actualizarClaveUsuario(nuevaClave) {
        const usuarioActivo = this.obtenerUsuarioActivo();
        let usuarios = JSON.parse(localStorage.getItem("banco360_usuarios") || "{}");

        if (usuarios[usuarioActivo]) {
            usuarios[usuarioActivo].clave = nuevaClave;
            localStorage.setItem("banco360_usuarios", JSON.stringify(usuarios));
            return true;
        }
        return false;
    }
}