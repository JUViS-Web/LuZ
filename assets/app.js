import { initializeLoginForm } from "./js/auth/login-form.js";
import { initializeSessionManager } from "./js/auth/session.js";
import { showInvitationSetup } from "./js/auth/invitation-setup.js";

import { handleSchoolAccess } from "./js/schools/school-router.js";

import { isPlatformAdmin } from "./js/admin/platform-admin.js";

import {
    showPlatformAdminDashboard
} from "./js/admin/platform-admin-dashboard.js";

let currentUserId = null;

async function routeUser(user) {
    const platformAdmin = await isPlatformAdmin(user.id);

    if (platformAdmin) {
        console.log("LUZ: Plattformadministrator erkannt.");
        showPlatformAdminDashboard();
        return;
    }

    await handleSchoolAccess(user);
}

async function handleSessionChange(session) {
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

    try {
        const invitationSetupShown = await showInvitationSetup(
            user,
            routeUser
        );

        if (invitationSetupShown) {
            return;
        }

        await routeUser(user);

    } catch (error) {
        console.error("LUZ: Zugriffsprüfung fehlgeschlagen:", error);

        currentUserId = null;

        const message = document.getElementById("message");

        if (message) {
            message.textContent =
                "Die Berechtigungen konnten nicht überprüft werden. Bitte versuchen Sie es erneut.";
        }
    }
}

function initializeApp() {
    initializeLoginForm();

    initializeSessionManager(handleSessionChange);

    console.log("LUZ erfolgreich gestartet.");
    console.log("Version 0.1");
}

initializeApp();
