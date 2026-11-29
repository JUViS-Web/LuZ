
const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "";

    if (!email || !password) {
        message.textContent =
            "Bitte füllen Sie alle Felder aus.";
        return;
    }

    if (!email.includes("@")) {
        message.textContent =
            "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
        return;
    }

    message.textContent =
        "Die Anmeldung wird derzeit eingerichtet. " +
        "Die Verbindung mit dem sicheren Benutzersystem folgt.";
});

console.log("LUZ wurde erfolgreich geladen.");
console.log("Entwicklungsstand: Version 0.1");

