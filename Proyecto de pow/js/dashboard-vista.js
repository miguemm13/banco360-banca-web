export class DashboardVista {
    constructor(modelo) {
        this.modelo = modelo;
        // Revisamos si el usuario había elegido ocultar su saldo antes
        this.saldoVisible = localStorage.getItem("banco360_saldo_visible") !== "false";

        // Atrapamos los elementos generales de la página
        this.views = document.querySelectorAll(".view");
        this.mainHeading = document.getElementById("main-heading");
        this.mainSubtitle = document.getElementById("main-subtitle");

        // Elementos específicos de la tarjeta de saldo
        this.balanceDisplay = document.getElementById("balance-display");
        this.balanceMasked = document.getElementById("balance-masked");
        this.toggleBalanceIcon = document.getElementById("toggle-balance-icon");
    }

    // Sirve para alternar entre ver la tabla completa del historial o ver los detalles de una sola transacción
    mostrarVistaDetalle(mostrar) {
        const viewHistorial = document.getElementById("view-historial");
        const viewDetalle = document.getElementById("view-detalle");

        if (viewHistorial && viewDetalle) {
            viewHistorial.hidden = mostrar;
            viewDetalle.hidden = !mostrar;

            if (mostrar) {
                viewHistorial.classList.remove("view--active");
                viewDetalle.classList.add("view--active");
            } else {
                viewDetalle.classList.remove("view--active");
                viewHistorial.classList.add("view--active");
            }
        }
    }

    // Actualiza el número grandote del saldo en la pantalla principal
    renderizarSaldo() {
        const saldoTotal = this.modelo.obtenerSaldoActual();

        // Verificamos que la tarjeta de saldo exista en esta página antes de intentar cambiarla
        if (this.balanceDisplay) {
            this.balanceDisplay.textContent = this.modelo.fmtBs(saldoTotal);
        }

        // Si el usuario quiere ver su saldo, lo mostramos y cambiamos el icono a "ocultar" (bx-hide / ojo tapado)
        if (this.saldoVisible) {
            if (this.balanceDisplay) this.balanceDisplay.hidden = false;
            if (this.balanceMasked) this.balanceMasked.hidden = true;
            if (this.toggleBalanceIcon) this.toggleBalanceIcon.className = "bx bx-hide";
        } else {
            // Si lo quiere ocultar, mostramos los asteriscos y cambiamos el icono a "mostrar" (bx-show / ojo normal)
            if (this.balanceDisplay) this.balanceDisplay.hidden = true;
            if (this.balanceMasked) this.balanceMasked.hidden = false;
            if (this.toggleBalanceIcon) this.toggleBalanceIcon.className = "bx bx-show";
        }
    }

    // Pone el nombre de usuario en la pantalla de perfil
    renderizarPerfilUsuario() {
        const idElement = document.getElementById("perfil-usuario-id");
        if (idElement) {
            idElement.textContent = this.modelo.obtenerUsuarioActivo();
        }
    }

    // Esta función se dispara cuando le das clic al icono del ojito
    alternarVisibilidadSaldo() {
        this.saldoVisible = !this.saldoVisible;
        localStorage.setItem("banco360_saldo_visible", this.saldoVisible);
        this.renderizarSaldo(); // Volvemos a pintar la tarjeta
    }

    // Dibuja la tablita chiquita que sale en el resumen de la cuenta
    renderizarMiniHistorial(onFilaClick) {
        const tablaBody = document.getElementById("mini-historial-body");
        if (!tablaBody) return;

        const ultimos = this.modelo.obtenerUltimosMovimientos();
        this.construirTablaHTML(tablaBody, ultimos, onFilaClick);
    }

    // Dibuja la tabla grande que sale en la página de Historial
    renderizarHistorialCompleto(onFilaClick) {
        const tablaBody = document.getElementById("historial-completo-body");
        if (!tablaBody) return;

        const filtrados = this.modelo.obtenerMovimientosFiltrados();
        this.construirTablaHTML(tablaBody, filtrados, onFilaClick);
    }

    // Función de ayuda que arma todo el HTML de las filas de las tablas para no repetir código
    construirTablaHTML(contenedor, lista, callbackClick) {
        // Si no hay transacciones, mostramos un mensaje bonito
        if (lista.length === 0) {
            contenedor.innerHTML = `<tr><td colspan="4" class="text-center" style="padding: 2rem;">No se encontraron movimientos registrados.</td></tr>`;
            return;
        }

        contenedor.innerHTML = lista.map(m => {
            const esIngreso = m.tipo === "in";
            // Asignamos clases y textos dependiendo de si entró o salió dinero
            const claseTag = esIngreso ? "tag--in" : "tag--out";
            const textoTag = esIngreso ? "Entrada" : "Salida";
            const claseMonto = esIngreso ? "amount--in" : "amount--out";
            const signo = esIngreso ? "" : "-";

            return `
                <tr data-id="${m.id}">
                    <td>${this.modelo.fmtFecha(m.fecha)}</td>
                    <td>${this.escapeHtml(m.concepto)}</td>
                    <td><span class="tag ${claseTag}">${textoTag}</span></td>
                    <td class="num ${claseMonto}">${signo}${this.modelo.fmtBs(m.importe)}</td>
                </tr>
            `;
        }).join("");

        // Le pegamos el evento de clic a cada fila para que abra los detalles
        contenedor.querySelectorAll("tr[data-id]").forEach(tr => {
            tr.addEventListener("click", () => callbackClick(tr.dataset.id));
        });
    }

    // Arma el panel lateral de detalles de una transacción cuando haces clic en la tabla
    renderizarDetalleTransaccion(id) {
        const mov = this.modelo.movimientos.find(x => x.id === id);
        const contenedor = document.getElementById("detalle-fields");
        if (!mov || !contenedor) return;

        const campos = [
            { k: "Código Único de Registro", v: mov.id },
            { k: "Número de Referencia", v: mov.referencia },
            { k: "Fecha de Liquidación", v: this.modelo.fmtFecha(mov.fecha) },
            { k: "Concepto / Descripción", v: mov.concepto },
            { k: "Tipo de Flujo", v: mov.tipo === "in" ? "Crédito (Entrada de Dinero)" : "Débito (Salida de Dinero)" },
            { k: "Monto Neto", v: this.modelo.fmtBs(mov.importe) },
            { k: "Canal de Operación", v: mov.canal },
            { k: "Estado de la Operación", v: mov.estado }
        ];

        contenedor.innerHTML = campos.map(c => `
            <div class="detalle-group">
                <dt class="text-muted text-xs font-semibold uppercase">${this.escapeHtml(c.k)}</dt>
                <dd class="text-base font-medium">${this.escapeHtml(c.v)}</dd>
            </div>
        `).join("");
    }

    // Hace aparecer el cuadrito flotante de notificaciones verdes o rojas
    mostrarToast(mensaje, tipo = "success") {
        const region = document.getElementById("toast-region");
        if (!region) return;

        const toast = document.createElement("div");
        toast.className = `toast toast--${tipo}`;
        toast.innerHTML = `
            <i class='bx ${tipo === 'success' ? 'bx-check-circle' : 'bx-error-circle'}'></i>
            <span>${mensaje}</span>
        `;
        region.appendChild(toast);

        // Truco de CSS para que la animación de entrada funcione correctamente
        void toast.offsetWidth;
        toast.classList.add("toast--in");

        // Lo quitamos después de 3.5 segundos
        setTimeout(() => {
            toast.classList.remove("toast--in");
            toast.classList.add("toast--out");
            toast.addEventListener("transitionend", () => toast.remove(), { once: true });
        }, 3500);
    }

    // Limpia textos raros para evitar que alguien inyecte código malicioso en los conceptos
    escapeHtml(str) {
        return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
}