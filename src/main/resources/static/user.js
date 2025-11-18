const API = window.location.origin + "/api/user";
const tableBody = document.getElementById("userTableBody");

function loadUserData() {
    const rolesCont = document.getElementById("roleSwitcher");
    if (!rolesCont) return;

    tableBody.innerHTML = "";

    fetch(API)
        .then(response => {
            if (!response.ok) throw new Error("Failed to load users");
            return response.json();
        })
        .then(user => {
            // ---- таблица ----
            const row = `
                <tr>
                    <td>${user.id}</td>
                    <td>${user.name}</td>
                    <td>${user.surname}</td>
                    <td>${user.age}</td>
                    <td>${user.email}</td>
                    <td>
                        ${user.roles.map(role =>
                role.role === "ADMIN"
                    ? `<span class="badge bg-danger me-1">ADMIN</span>`
                    : `<span class="badge bg-success me-1">${role.role}</span>`
            ).join("")}
                    </td>
                </tr>
            `;
            tableBody.insertAdjacentHTML("beforeend", row);

            // ---- роли ----
            const roles = user.roles.map(r => r.role);

            let html = "";

            const sortedRoles = roles.sort((a, b) => {
                if (a === "ADMIN") return -1;
                if (b === "ADMIN") return 1;
                return 0;
            });

            sortedRoles.forEach(role => {
                let icon = "";
                let link = "";

                switch (role) {
                    case "ADMIN":
                        icon = '<i class="bi bi-shield-check me-2"></i>';
                        link = "/admin";
                        break;

                    case "USER":
                        icon = '<i class="bi bi-person me-2"></i>';
                        link = "/user";
                        break;

                    default:
                        icon = '<i class="bi bi-gear me-2"></i>';
                        link = "/user";
                }

                html += `
                    <button class="list-group-item list-group-item-action role-btn"
                        data-role="${role}"
                        onclick="setActiveRole('${role}', '${link}')">
                        ${icon}${role}
                    </button>
                `;
            });

            rolesCont.innerHTML = html;

            let activeRole = localStorage.getItem("activeRole");

// если activeRole нет — выбираем приоритетную
            if (!activeRole) {
                if (roles.includes("ADMIN")) {
                    activeRole = "ADMIN";
                } else if (roles.includes("USER")) {
                    activeRole = "USER";
                } else {
                    activeRole = roles[0];
                }

                // сохраняем
                localStorage.setItem("activeRole", activeRole);
            }

// подсветка кнопки
            const activeBtn = rolesCont.querySelector(`[data-role="${activeRole}"]`);
            if (activeBtn) activeBtn.classList.add("active");
        })
        .catch(error => console.error("Error:", error));
}

function setActiveRole(role, link) {
    localStorage.setItem("activeRole", role);
    window.location.href = link;
}

async function loadAuthUserHeader() {
    const nameSpan = document.getElementById("authUserName");
    const rolesSpan = document.getElementById("authUserRoles");

    if (!nameSpan || !rolesSpan) return; // На этой странице нет контейнера

    try {
        const response = await fetch(API);
        const user = await response.json();

        // Имя или email
        nameSpan.textContent = user.email;

        // Роли через запятую
        rolesSpan.textContent = user.roles
            .map(r => r.role)
            .join(", ");

    } catch (e) {
        console.error("Error loading auth header:", e);
    }
}

function setupLogout() {
    const logoutBtn = document.getElementById("logoutBtn");
    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", async () => {

        // удаляем выбранную роль (если используешь)
        localStorage.removeItem("activeRole");

        try {
            await fetch("/logout", {
                method: "POST",
                credentials: "include" // обязательно передавать cookie JSESSIONID
            });

            // После успешного logout — переход на страницу логина
            window.location.href = "/login";

        } catch (e) {
            console.error("Logout failed:", e);
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    loadUserData();
    loadAuthUserHeader();
    setupLogout();
});
