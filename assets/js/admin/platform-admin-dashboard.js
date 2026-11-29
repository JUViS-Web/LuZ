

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
            console.error(
                "LUZ: Schulverwaltung konnte nicht geöffnet werden:",
                error
            );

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

    content.append(
        heading,
        description,
        section
    );

    createPlatformLayout(content);
}
