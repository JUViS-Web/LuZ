
import { signOut } from "../auth/session.js";

export function createPlatformLayout(content, options = {}) {
    const app = document.getElementById("app");

    if (!app) return;

    const layout = document.createElement("div");
    layout.className = "luz-layout";

    const sidebar = document.createElement("aside");
    sidebar.className = "luz-sidebar";

    const logo = document.createElement("div");
    logo.className = "luz-brand";
    logo.textContent = "LUZ";

    const subtitle = document.createElement("div");
    subtitle.className = "luz-brand-subtitle";
    subtitle.textContent = "Plattformverwaltung";

    const navigation = document.createElement("nav");
    navigation.className = "luz-navigation";

    const navigationItems = [
        { key: "overview", label: "Übersicht", icon: "⌂" },
        { key: "schools", label: "Schulen", icon: "▤" },
        { key: "users", label: "Benutzer", icon: "♙" },
        { key: "activities", label: "Aktivitäten", icon: "◷" },
        { key: "settings", label: "Einstellungen", icon: "⚙" }
    ];

    navigationItems.forEach((item) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "luz-nav-item";

        if (options.activePage === item.key) {
            button.classList.add("active");
        }

        const icon = document.createElement("span");
        icon.className = "luz-nav-icon";
        icon.textContent = item.icon;

        const label = document.createElement("span");
        label.textContent = item.label;

        button.append(icon, label);

        const action = options.onNavigate?.[item.key];

        if (typeof action === "function") {
            button.addEventListener("click", async () => {
                button.disabled = true;

                try {
                    await action();
                } catch (error) {
                    console.error(
                        `LUZ: Navigation zu ${item.label} fehlgeschlagen:`,
                        error
                    );

                    alert("Die gewünschte Seite konnte nicht geöffnet werden.");
                } finally {
                    button.disabled = false;
                }
            });
        }

        navigation.appendChild(button);
    });

    sidebar.append(logo, subtitle, navigation);

    const mainArea = document.createElement("div");
    mainArea.className = "luz-main-area";

    const header = document.createElement("header");
    header.className = "luz-topbar";

    const pageTitle = document.createElement("div");
    pageTitle.className = "luz-topbar-title";
    pageTitle.textContent =
        options.title || "Plattformverwaltung";

    const userArea = document.createElement("div");
    userArea.className = "luz-user-area";

    const user = document.createElement("div");
    user.className = "luz-user";
    user.textContent = "Plattformadministrator";

    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "luz-logout-button";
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

    userArea.append(user, logoutButton);
    header.append(pageTitle, userArea);

    const main = document.createElement("main");
    main.className = "luz-content";

    if (content) {
        main.appendChild(content);
    }

    mainArea.append(header, main);
    layout.append(sidebar, mainArea);

    app.replaceChildren(layout);
}
