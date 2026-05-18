export class LoginVista {
    constructor() {
        this.views = {
            login: document.getElementById("view-login"),
            register: document.getElementById("view-register"),
            security: document.getElementById("view-security-setup"),
            recovery: document.getElementById("view-recovery")
        };
    }

    switchView(viewName) {
        Object.keys(this.views).forEach(key => {
            if (this.views[key]) {
                const isActive = key === viewName;
                this.views[key].hidden = !isActive;
                if (isActive) this.views[key].classList.add("active");
                else this.views[key].classList.remove("active");
            }
        });
    }

    showToast(message, variant = "ok") {
        const region = document.getElementById("toast-region");
        if (!region) return;

        const el = document.createElement("div");
        el.className = `toast toast--${variant}`;
        el.setAttribute("role", "status");
        el.innerHTML = variant === 'ok'
            ? `<i class='bx bx-check-circle'></i> <span>${message}</span>`
            : `<i class='bx bx-error-circle'></i> <span>${message}</span>`;

        region.appendChild(el);

        void el.offsetWidth; // Forzar reflow animado en el navegador
        el.classList.add("toast--in");

        setTimeout(() => {
            el.classList.remove("toast--in");
            el.classList.add("toast--out");
            el.addEventListener("transitionend", () => el.remove(), { once: true });
        }, 4000);
    }
}