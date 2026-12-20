if (getSession()) location.href = "../checker_functionality/index.html";

const form = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const rememberBox = document.getElementById("remember");

enableToggle("togglePass", "password");
clearErrorsOnInput();

// Pre-fill remembered email
const remembered = localStorage.getItem(REMEMBER_KEY);
if (remembered) {
    emailInput.value = remembered;
    rememberBox.checked = true;
}

// Message after signup / password reset
const params = new URLSearchParams(location.search);
if (params.get("registered")) showAlert("Account created. Log in to continue.", "ok");
if (params.get("reset")) showAlert("Password updated. Log in with your new password.", "ok");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const okEmail = checkEmail("email");
    const password = document.getElementById("password").value;
    const okPass = setError("password", password ? "" : "Password is required.");
    if (!okEmail || !okPass) return;

    const email = emailInput.value.trim().toLowerCase();
    const user = loadUsers()[email];

    if (!user || user.hash !== await hash(password)) {
        showAlert("Incorrect email or password.", "err");
        return;
    }

    if (rememberBox.checked) localStorage.setItem(REMEMBER_KEY, email);
    else localStorage.removeItem(REMEMBER_KEY);

    // Remember Me keeps the session after the browser closes
    const store = rememberBox.checked ? localStorage : sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify({ email, name: user.name }));

    location.href = "../checker_functionality/index.html";
});