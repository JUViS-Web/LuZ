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
        "Willkommen in der zentralen Administration von LUZ.";

    const status = document.createElement("p");
    status.textContent =
        "Sie sind als Plattformadministrator angemeldet.";

    const schoolManagement = document.createElement("button");
    schoolManagement.type = "button";
    schoolManagement.className = "school-selection-button";
    schoolManagement.textContent = "Schulen verwalten";
    schoolManagement.disabled = true;

    const userManagement = document.createElement("button");
    userManagement.type = "button";
    userManagement.className = "school-selection-button";
    userManagement.textContent = "Benutzer verwalten";
    userManagement.disabled = true;

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "logout-button";
    logoutButton.textContent = "Abmelden";

    logoutButton.addEventListener("click", async () => {
        const { signOut } = await import("../auth/session.js");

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
        schoolManagement,
        userManagement,
        logoutButton
    );

    main.appendChild(card);
    oldMain.replaceWith(main);
}
