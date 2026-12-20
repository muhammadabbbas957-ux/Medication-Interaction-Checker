const USERS_KEY = "mi_users";
const SESSION_KEY = "mi_session";
const REMEMBER_KEY = "mi_remember";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function loadUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || {}; }
    catch { return {}; }
}

function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

async function hash(text) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function getSession() {
    return JSON.parse(
        sessionStorage.getItem(SESSION_KEY) ||
        localStorage.getItem(SESSION_KEY) ||
        "null"
    );
}

function logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    location.href = "index.html";
}

function setError(inputId, msg) {
    document.getElementById(inputId).classList.toggle("invalid", !!msg);
    document.getElementById(inputId + "Error").textContent = msg || "";
    return !msg;
}

function showAlert(msg, type) {
    const a = document.getElementById("alert");
    a.textContent = msg;
    a.className = "alert show " + type;
}

function checkEmail(id) {
    const v = document.getElementById(id).value.trim();
    return setError(id, !v ? "Email is required." : !EMAIL_RE.test(v) ? "Enter a valid email address." : "");
}

function checkPassword(id) {
    const v = document.getElementById(id).value;
    return setError(id, !v ? "Password is required." : v.length < 8 ? "Use at least 8 characters." : "");
}

function enableToggle(buttonId, inputId) {
    const btn = document.getElementById(buttonId);
    const input = document.getElementById(inputId);
    btn.addEventListener("click", () => {
        const hidden = input.type === "password";
        input.type = hidden ? "text" : "password";
        btn.textContent = hidden ? "Hide" : "Show";
    });
}

function clearErrorsOnInput() {
    document.querySelectorAll("input").forEach(i =>
        i.addEventListener("input", () => i.classList.contains("invalid") && setError(i.id, ""))
    );
}