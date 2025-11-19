
export async function apiGet(url) {
    const r = await fetch(url, {credentials: "include"});
    if (!r.ok) throw new Error(r.status);
    return r.json();
}

export async function loadAuthUserHeader(apiUrl) {
    const nameSpan = document.getElementById("authUserName");
    const rolesSpan = document.getElementById("authUserRoles");

    if (!nameSpan || !rolesSpan) return; // На этой странице нет контейнера

    try {
        const user = await apiGet(apiUrl);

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

export async function setupLogout() {
    const logoutBtn = document.getElementById("logoutBtn");
    if (!logoutBtn) return;

    logoutBtn.addEventListener("click", async () => {
        localStorage.removeItem("activeRole");
        await fetch("/logout", {method: "POST", credentials: "include"});
        window.location.href = "/login";
    });
}

export async function getCurrentRoles(apiUrl) {
    const container = document.getElementById("roleSwitcher");
    if (!container) {
        return;
    }

    const user = await apiGet(apiUrl);

    const roles = user.roles.map(r => r.role);

    let html = '';

    const sortedRoles = roles.sort
    ((a, b) => a === "ADMIN" ? -1 : b === "ADMIN" ? 1 : 0);

    sortedRoles.forEach(role => {
        let icon = "";
        let link = "";

        switch (role) {
            case "ADMIN":
                icon = '<i class="bi bi-shield-check me-2"></i>'
                link = "/admin";
                break;

            case "USER":
                icon = '<i class="bi bi-person me-2"></i>';
                link = "/user"
                break;

            default:
                icon = '<i class="bi bi-person me-2"></i>USER';
                link = "/user"
                break;
        }

        html += `
            <button class="list-group-item list-group-item-action role-btn"
                    data-role="${role}"
                    onclick="setActiveRole('${role}', '${link}')">
                ${icon}${role}
            </button>
        `;
    });

    container.innerHTML = html;
    let activeRole = localStorage.getItem("activeRole");
    if (!activeRole) {
        if (roles.includes("ADMIN")) {
            activeRole = "ADMIN";
        } else if (roles.includes("USER")) {
            activeRole = "USER";
        }
        localStorage.setItem("activeRole", activeRole);
    }
    const activeBtn = container.querySelector(`[data-role="${activeRole}"]`);
    if (activeBtn) activeBtn.classList.add("active");
}

export function setActiveRole(role, link) {
    localStorage.setItem("activeRole", role);
    window.location.href = link;
}

export async function getData(apiUrl, tableBodyId, isAdmin) {
    const tableBody = document.getElementById(tableBodyId);
    if (!tableBody) return;

    tableBody.innerHTML = "";

    try {
        const data = await apiGet(apiUrl);
        const users = Array.isArray(data) ? data : [data];

        users.forEach(user => {
            let row = `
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
                        ${isAdmin ? `
                        <td>
                            <button class="btn btn-warning btn-sm"
                                data-bs-toggle="modal"
                                data-bs-target="#userEditModal"
                                data-user-id="${user.id}"
                                data-user-firstname="${user.name}"
                                data-user-lastname="${user.surname}"
                                data-user-age="${user.age}"
                                data-user-email="${user.email}"
                                data-user-roles="${user.roles.map(r => r.role).join(',')}">
                                <i class="bi bi-pencil"></i> Edit
                            </button>
                        </td>
                        <td>
                            <button class="btn btn-danger btn-sm"
                                data-bs-toggle="modal"
                                data-bs-target="#userDeleteModal"
                                data-user-id="${user.id}"
                                data-user-firstname="${user.name}"
                                data-user-lastname="${user.surname}"
                                data-user-age="${user.age}"
                                data-user-email="${user.email}"
                                data-user-roles="${user.roles.map(r => r.role).join(',')}">
                                <i class="bi bi-trash"></i> Delete
                            </button>
                        </td>`
                : `<td></td><td></td>`}
                </tr>
                    `;
            tableBody.insertAdjacentHTML("beforeend", row);
        });
        if (typeof updateUsersBadge === "function") updateUsersBadge();
    } catch (error) {
        console.error("Error loading users:", error);
    }
}

window.setActiveRole = setActiveRole;
