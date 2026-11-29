import { signOut } from "../auth/session.js";

function createMainContainer() {
    const main = document.createElement("main");
    main.className = "login-container";

    const card = document.createElement("section");
    card.className = "login-card";

    main.appendChild(card);

    return { main, card };
}

export function showSchoolSelection(schools) {
    const app = document.getElementById("app");
    const oldMain = app?.querySelector("main");

    if (!app || !oldMain) {
        return;
    }

    const { main, card } = createMainContainer();

    const heading = document.createElement("h1");
    heading.textContent = "Schule auswählen";

    const description = document.createElement("p");
    description.textContent =
        "Bitte wählen Sie die Schule aus, mit der Sie arbeiten möchten.";

    card.append(heading, description);

    schools.forEach((membership) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "school-selection-button";
        button.textContent = membership.school.name;

        button.addEventListener("click", () => {
            sessionStorage.setItem(
                "luz_active_school_id",
                membership.school.id
            );

            sessionStorage.setItem(
                "luz_active_school_name",
                membership.school.name
            );

            showSchoolDashboard(membership.school);
        });

        card.appendChild(button);
    });

    oldMain.replaceWith(main);
}

export function showSchoolDashboard(school) {
    const app = document.getElementById("app");
    const oldMain = app?.querySelector("main");

    if (!app || !oldMain) {
        return;
    }

    const { main, card } = createMainContainer();

    const heading = document.createElement("h1");
    heading.textContent = school.name;

    const description = document.createElement("p");
    description.textContent =
        "Willkommen in der Schulverwaltung von LUZ.";

    const status = document.createElement("p");
    status.textContent =
        "Das Schul-Dashboard wird derzeit entwickelt.";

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

            alert("Die Abmeldung ist fehlgeschlagen. Bitte versuchen Sie es erneut.");
        }
    });

    card.append(
        heading,
        description,
        status,
        logoutButton
    );

    oldMain.replaceWith(main);
}
