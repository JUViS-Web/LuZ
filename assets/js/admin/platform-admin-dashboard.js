import { showSchoolManagement } from "./school-management.js";
import { showUserManagement } from "./user-management.js";
import { createPlatformLayout } from "../layout/platform-layout.js";

export function showPlatformAdminDashboard() {
    const content = document.createElement("div");

    const heading = document.createElement("h1");
    heading.textContent = "Übersicht";

    const description = document.createElement("p");
    description.textContent =
        "Zentrale Verwaltung aller Schulen und Benutzer der LUZ-Plattform.";

    // Schulverwaltung

    const schoolCard = document.createElement("section");
    schoolCard.className = "luz-card";

    const schoolHeading = document.createElement("h2");
    schoolHeading.textContent = "Schulverwaltung";

    const schoolDescription = document.createElement("p");
    schoolDescription.textContent =
        "Erstellen und verwalten Sie die Schulen der LUZ-Plattform.";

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

    schoolCard.append(
        schoolHeading,
        schoolDescription,
        schoolButton
    );

    // Benutzerverwaltung

    const userCard = document.createElement("section");
    userCard.className = "luz-card";

    const userHeading = document.createElement("h2");
    userHeading.textContent = "Benutzerverwaltung";

    const userDescription = document.createElement("p");
    userDescription.textContent =
        "Laden Sie Benutzer ein und verwalten Sie ihre Schulzugehörigkeiten und Rollen.";

    const userButton = document.createElement("button");
    userButton.type = "button";
    userButton.textContent = "Benutzer verwalten";

    userButton.addEventListener("click", async () => {
        userButton.disabled = true;

        try {
            await showUserManagement();
        } catch (error) {
            console.error("LUZ: Benutzerverwaltung konnte nicht geöffnet werden:", error);
            alert("Die Benutzerverwaltung konnte nicht geöffnet werden.");
        } finally {
            userButton.disabled = false;
        }
    });

    userCard.append(
        userHeading,
        userDescription,
        userButton
    );

    content.append(
        heading,
        description,
        schoolCard,
        userCard
    );

    
createPlatformLayout(content, {
    title: "Plattformverwaltung",
    activePage: "overview",

    onNavigate: {
        overview: showPlatformAdminDashboard,
        schools: showSchoolManagement,
        users: showUserManagement
    }
});
}
