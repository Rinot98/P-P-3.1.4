const API = window.location.origin + "/api/admin";
const tableBody = document.getElementById("usersTableBody");

function getAllUsers() {
    tableBody.innerHTML = "";

    fetch(API + "/users")
        .then(response => {
            if (!response.ok) throw new Error("Failed to load users");
            return response.json();
        })
        .then(data => {
            data.forEach(user => {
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
                        </td>
                    </tr>
                `;
                tableBody.insertAdjacentHTML("beforeend", row);
            });
            updateUsersBadge();
        })
        .catch(error => console.error("Error loading users:", error));
}

function updateUsersBadge() {
    const badge = document.getElementById("totalUsersBadge");
    const table = document.getElementById("usersTableBody");

    if (!badge || !table) return;

    badge.textContent = "Total users: " + String(table.rows.length);
}

async function getCurrentUserRoles() {
    const container = document.getElementById("roleSwitcher");
    if (!container) {
        return;
    }

    const response = await fetch(API + "/users/me");
    const user = await response.json();

    const roles = user.roles.map(r => r.role);

    let html = '';

    const sortedRoles = roles.sort(role => role === "ADMIN" ? -1 : 1);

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
    const activeRole = localStorage.getItem("activeRole");
    const activeBtn = container.querySelector(`[data-role="${activeRole}"]`);
    if (activeBtn) activeBtn.classList.add("active");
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
        const response = await fetch(API + "/users/me");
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

    const userEditModal = document.getElementById('userEditModal');
    const userDeleteModal = document.getElementById('userDeleteModal');

    // === MODAL HANDLERS ===
    userEditModal.addEventListener('show.bs.modal', event => {
        fillUserData(event.relatedTarget, 'edit');
    });

    userDeleteModal.addEventListener('show.bs.modal', event => {
        fillUserData(event.relatedTarget, 'delete');
    });

    function fillUserData(button, mode) {
        const id = button.getAttribute("data-user-id");
        const name = button.getAttribute("data-user-firstname");
        const surname = button.getAttribute("data-user-lastname");
        const age = button.getAttribute("data-user-age");
        const email = button.getAttribute("data-user-email");
        const roles = button.getAttribute("data-user-roles").split(",");

        if (mode === 'edit') {
            document.getElementById('displayUserId').value = id;
            document.getElementById('editUserId').value = id;
            document.getElementById('editName').value = name;
            document.getElementById('editSurname').value = surname;
            document.getElementById('editAge').value = age;
            document.getElementById('editEmail').value = email;

            const rolesSelect = document.getElementById('editRoles');
            rolesSelect.innerHTML = "";

            ["ADMIN", "USER"].forEach(role => {
                const option = document.createElement("option");
                option.value = role;
                option.textContent = role;
                if (roles.includes(role)) option.selected = true;
                rolesSelect.appendChild(option);
            });

        } else {
            document.getElementById('deleteFormUserId').value = id;
            document.getElementById('deleteUserId').value = id;
            document.getElementById('deleteUserName').value = name;
            document.getElementById('deleteUserSurname').value = surname;
            document.getElementById('deleteUserAge').value = age;
            document.getElementById('deleteUserEmail').value = email;

            const roleBox = document.getElementById("deleteUserRoles");
            roleBox.innerHTML = "";
            roles.forEach(r => {
                const div = document.createElement("div");
                div.textContent = r;
                roleBox.appendChild(div);
            });
        }
    }

    // RESET ON CLOSE
    userEditModal.addEventListener('hidden.bs.modal', () => {
        document.getElementById('userEditForm').reset();
    });

    userDeleteModal.addEventListener('hidden.bs.modal', () => {
        document.getElementById('userDeleteForm').reset();
    });

    // === ADD USER SUBMIT ===
    document.getElementById("userCreateForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const roles = Array.from(document.getElementById("userRoles").selectedOptions)
            .map(o => o.value);

        const user = {
            name: document.getElementById("name").value,
            surname: document.getElementById("surname").value,
            age: document.getElementById("age").value,
            email: document.getElementById("email").value,
            password: document.getElementById("password").value,
            roles: roles
        }

        const response = await fetch(`${API}/users`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(user)
        });

        if (response.ok) {
            // обновить таблицу
            getAllUsers();

            // сбросить форму
            document.getElementById("userCreateForm").reset();

            // переключить вкладку Users Table
            document.querySelector('#table-tab').click();
        } else {
            alert("Error: cannot create user");
        }
    });

    // === EDIT USER SUBMIT ===
    document.getElementById("userEditForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("editUserId").value;

        const roles = Array.from(document.getElementById("editRoles").selectedOptions)
            .map(o => o.value);

        const payload = {
            name: document.getElementById("editName").value,
            surname: document.getElementById("editSurname").value,
            age: document.getElementById("editAge").value,
            email: document.getElementById("editEmail").value,
            password: document.getElementById("editPassword").value,
            roles: roles
        };

        if (!payload.password) delete payload.password;

        await fetch(`${API}/users/${id}`, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        getAllUsers();
        bootstrap.Modal.getInstance(userEditModal).hide();
    });

    // === DELETE USER SUBMIT ===
    document.getElementById("userDeleteForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("deleteFormUserId").value;

        await fetch(`${API}/users/${id}`, {
            method: "DELETE"
        });

        getAllUsers();
        bootstrap.Modal.getInstance(userDeleteModal).hide();
    });

    // LOAD USERS
    getAllUsers();
    // LOAD ROLES
    getCurrentUserRoles();
    loadAuthUserHeader();
    setupLogout();
});
