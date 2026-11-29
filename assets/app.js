import { initializeLoginForm } from "./js/auth/login-form.js";
import { initializeSessionManager } from "./js/auth/session.js";
import { handleSchoolAccess } from "./js/schools/school-router.js";

let currentUserId = null;

async function handleSessionChange(session) {
    const message = document.getElementById("message");

    if (!session) {
        currentUserId = null;
        console.log("LUZ: Keine aktive Sitzung.");
        return;
    }

    const user = session.user;

    if (!user?.id || currentUserId === user.id) {
        return;
    }

    currentUserId = user.id;

    console.log("LUZ: Benutzer angemeldet.");

    await handleSchoolAccess(user);
}

function initializeApp() {
    initializeLoginForm();

    initializeSessionManager(handleSessionChange);

    console.log("LUZ erfolgreich gestartet.");
    console.log("Version 0.1");
}

initializeApp();
