import { signOut } from "../auth/session.js";
import { showSchoolManagement } from "./school-management.js";

export function showPlatformAdminDashboard() {
    const app = document.getElementById("app");
    const oldMain = app?.querySelector("main");

    if (!app || !oldMain) {
        return;
    }

    const main = document.createElement("main");
    main.className = "login-container";

    const card = document.createElement("section");
    card.className = "login-card";

    const heading = document.createElement("h1");
    heading.textContent = "LUZ-Plattformverwaltung";

    const description = document.createElement("p");
    description.textContent =
        "Zentrale Verwaltung der LUZ-Plattform.";

    const status = document.createElement("p");
    status.textContent =
        "Sie sind als Plattformadministrator angemeldet.";

    const schoolButton = document.createElement("button");
    schoolButton.type = "button";
    schoolButton.className = "school-selection-button";
    schoolButton.textContent = "Schulen verwalten";

    schoolButton.addEventListener("click", async () => {
        schoolButton.disabled = true;

        try {
            await showSchoolManagement();
        } catch (error) {
            console.error("LUZ: Schulverwaltung konnte nicht geöffnet werden:", error);
            alert("Die Schulverwaltung konnte nicht geöffnet werden.");
        } finally {
            schoolButton.disabled = false;
        }
    });

    const userButton = document.createElement("button");
    userButton.type = "button";
    userButton.className = "school-selection-button";
    userButton.textContent = "Benutzer verwalten";
    userButton.disabled = true;

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "logout-button";
    logoutButton.textContent = "Abmelden";

    logoutButton.addEventListener("click", async () => {
        logoutButton.disabled = true;
        logoutButton.textContent = "Abmeldung läuft ...";

        try {
            await signOut();

            sessionStorage.removeItem("luz_active_school_id");
            sessionStorage.removeItem("luz_active_school_name");

            window.location.reload();

        } catch (error) {
            console.error("LUZ: Abmeldung fehlgeschlagen:", error);

            logoutButton.disabled = false;
            logoutButton.textContent = "Abmelden";

            alert("Die Abmeldung ist fehlgeschlagen.");
        }
    });

    card.append(
        heading,
        description,
        status,
        schoolButton,
        userButton,
        logoutButton
    );

    main.appendChild(card);
    oldMain.replaceWith(main);
}
