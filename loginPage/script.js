
const form = document.getElementById("loginForm");

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    if (email && password) {
        alert("Login interface working! Connect authentication to continue.");
    }

});

document.getElementById("forgot").addEventListener("click", function(event) {

    event.preventDefault();

    alert("Password recovery will be available soon.");

});
