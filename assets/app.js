import { initializeLoginForm } from "./js/auth/login-form.js";
import { initializeSessionManager } from "./js/auth/session.js";

function handleSessionChange(session) {
    const message = document.getElementById("message");

    if (session) {
        console.log("LUZ: Benutzer ist angemeldet.");

        if (message) {
            message.textContent =
                "Sie sind angemeldet. Das Dashboard wird vorbereitet.";
        }
    } else {
        console.log("LUZ: Keine aktive Sitzung.");
    }
}

function initializeApp() {
    initializeLoginForm();

    initializeSessionManager(handleSessionChange);

    console.log("LUZ erfolgreich gestartet.");
    console.log("Version 0.1");
}

initializeApp();
