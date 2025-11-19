import {
    getData,
    loadAuthUserHeader,
    setupLogout,
    getCurrentRoles
} from "./core.js";

const API = window.location.origin + "/api/user";
window.setActiveRole = setActiveRole;

document.addEventListener("DOMContentLoaded", () => {
    getData(API, "userTableBody", false);
    loadAuthUserHeader(API);
    getCurrentRoles(API);
    setupLogout();
});
