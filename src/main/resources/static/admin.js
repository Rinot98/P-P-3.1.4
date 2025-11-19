import {
    getData,
    getCurrentRoles,
    loadAuthUserHeader,
    setupLogout,
    setActiveRole
} from "./core.js";

const API = window.location.origin + "/api/admin";
const tableBodyId = "usersTableBody";
window.setActiveRole = setActiveRole;

function getCsrfToken() {
    return document.cookie
        .split("; ")
        .find(row => row.startsWith("XSRF-TOKEN="))
        ?.split("=")[1];
}

function updateUsersBadge() {
    const badge = document.getElementById("totalUsersBadge");
    const table = document.getElementById("usersTableBody");

    if (!badge || !table) return;

    badge.textContent = "Total users: " + table.rows.length;
}

window.updateUsersBadge = updateUsersBadge;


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
                const opt = document.createElement("option");
                opt.value = role;
                opt.textContent = role;
                if (roles.includes(role)) opt.selected = true;
                rolesSelect.appendChild(opt);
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

    // RESET FORMS AFTER MODAL CLOSE
    userEditModal.addEventListener('hidden.bs.modal', () => {
        document.getElementById('userEditForm').reset();
    });

    userDeleteModal.addEventListener('hidden.bs.modal', () => {
        document.getElementById('userDeleteForm').reset();
    });

    // === CREATE USER ===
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
        };

        const response = await fetch(API + "/users", {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": getCsrfToken()
            },
            body: JSON.stringify(user)
        });

        if (response.ok) {
            getData(API + "/users", tableBodyId, true);
            document.getElementById("userCreateForm").reset();
            document.querySelector('#table-tab').click();
        } else {
            alert("Error: cannot create user");
        }
    });

    // === EDIT USER ===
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
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": getCsrfToken()
            },
            body: JSON.stringify(payload)
        });

        getData(API + "/users", tableBodyId, true);
        bootstrap.Modal.getInstance(userEditModal).hide();
    });

    // === DELETE USER ===
    document.getElementById("userDeleteForm").addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById("deleteFormUserId").value;

        await fetch(`${API}/users/${id}`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                "X-XSRF-TOKEN": getCsrfToken()
            }
        });
        getData(API + "/users", tableBodyId, true);
        bootstrap.Modal.getInstance(userDeleteModal).hide();
    });

    getData(API + "/users", tableBodyId, true); // ← admin mode enabled
    getCurrentRoles(API + "/users/me");
    loadAuthUserHeader(API + "/users/me");
    setupLogout();
});
