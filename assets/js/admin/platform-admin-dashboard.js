
import { signOut } from "../auth/session.js";
import { showSchoolManagement } from "./school-management.js";
import { createPlatformLayout } from "../layout/platform-layout.js";

export function showPlatformAdminDashboard() {
    const content = document.createElement("div");

    const heading = document.createElement("h1");
    heading.textContent = "Übersicht";

    const description = document.createElement("p");
    description.textContent =
        "Zentrale Verwaltung aller Schulen und Benutzer der LUZ-Plattform.";

    const section = document.createElement("section");
    section.className = "luz-card";

    const sectionHeading = document.createElement("h2");
    sectionHeading.textContent = "Schulverwaltung";

    const sectionDescription = document.createElement("p");
    sectionDescription.textContent =
        "Erstellen und verwalten Sie die Schulen, die LUZ verwenden.";

    const schoolButton = document.createElement("button");
    schoolButton.type = "button";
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

    section.append(
        sectionHeading,
        sectionDescription,
        schoolButton
    );

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.textContent = "Abmelden";
    logoutButton.className = "logout-button";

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

    content.append(
        heading,
        description,
        section,
        logoutButton
    );

    createPlatformLayout(content);
}
