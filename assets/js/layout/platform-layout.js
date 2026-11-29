
export function createPlatformLayout(content) {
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
        { label: "Übersicht", icon: "⌂", active: true },
        { label: "Schulen", icon: "▤" },
        { label: "Benutzer", icon: "♙" },
        { label: "Aktivitäten", icon: "◷" },
        { label: "Einstellungen", icon: "⚙" }
    ];

    navigationItems.forEach((item) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "luz-nav-item";

        if (item.active) {
            button.classList.add("active");
        }

        const icon = document.createElement("span");
        icon.className = "luz-nav-icon";
        icon.textContent = item.icon;

        const label = document.createElement("span");
        label.textContent = item.label;

        button.append(icon, label);
        navigation.appendChild(button);
    });

    sidebar.append(logo, subtitle, navigation);

    const mainArea = document.createElement("div");
    mainArea.className = "luz-main-area";

    const header = document.createElement("header");
    header.className = "luz-topbar";

    const pageTitle = document.createElement("div");
    pageTitle.className = "luz-topbar-title";
    pageTitle.textContent = "Plattformverwaltung";

    const user = document.createElement("div");
    user.className = "luz-user";
    user.textContent = "Plattformadministrator";

    header.append(pageTitle, user);

    const main = document.createElement("main");
    main.className = "luz-content";

    if (content) {
        main.appendChild(content);
    }

    mainArea.append(header, main);
    layout.append(sidebar, mainArea);

    app.replaceChildren(layout);
}
