import { supabase } from "../supabase/client.js";
import { showSchoolManagement } from "./school-management.js";
import { showUserManagement } from "./user-management.js";
import { createPlatformLayout } from "../layout/platform-layout.js";

function createStatCard(label, value, description) {
    const card = document.createElement("section");
    card.className = "luz-card luz-dashboard-stat";

    const title = document.createElement("p");
    title.className = "luz-dashboard-stat-label";
    title.textContent = label;

    const number = document.createElement("strong");
    number.className = "luz-dashboard-stat-value";
    number.textContent = value;

    const note = document.createElement("p");
    note.className = "luz-dashboard-stat-description";
    note.textContent = description;

    card.append(title, number, note);
    return card;
}

function createActionCard(title, description, buttonLabel, action) {
    const card = document.createElement("section");
    card.className = "luz-card luz-dashboard-action";

    const heading = document.createElement("h2");
    heading.textContent = title;

    const text = document.createElement("p");
    text.textContent = description;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = buttonLabel;
    button.addEventListener("click", async () => {
        button.disabled = true;
        try {
            await action();
        } catch (error) {
            console.error("LUZ: Dashboard-Aktion fehlgeschlagen:", error);
            alert("Die gewünschte Seite konnte nicht geöffnet werden.");
        } finally {
            button.disabled = false;
        }
    });

    card.append(heading, text, button);
    return card;
}

export async function showPlatformAdminDashboard() {
    const content = document.createElement("div");
    content.className = "luz-platform-dashboard";

    const heading = document.createElement("div");
    heading.className = "luz-dashboard-heading";

    const title = document.createElement("h1");
    title.textContent = "Übersicht";

    const description = document.createElement("p");
    description.textContent =
        "Zentrale Übersicht und Verwaltung der LUZ-Plattform.";

    heading.append(title, description);

    const stats = document.createElement("div");
    stats.className = "luz-dashboard-stats";

    const totalStat = createStatCard("Schulen insgesamt", "…", "Alle angelegten Schulen");
    const activeStat = createStatCard("Aktive Schulen", "…", "Schulen mit aktivem Status");
    const inactiveStat = createStatCard("Weitere Status", "…", "Nicht aktive oder archivierte Schulen");

    stats.append(totalStat, activeStat, inactiveStat);

    const recentCard = document.createElement("section");
    recentCard.className = "luz-card luz-dashboard-recent";

    const recentHeading = document.createElement("h2");
    recentHeading.textContent = "Zuletzt angelegte Schulen";

    const recentList = document.createElement("div");
    recentList.className = "luz-dashboard-recent-list";
    recentList.textContent = "Daten werden geladen …";

    recentCard.append(recentHeading, recentList);

    const actions = document.createElement("div");
    actions.className = "luz-dashboard-actions";

    actions.append(
        createActionCard(
            "Schulverwaltung",
            "Schulen anlegen, suchen und deren Status einsehen.",
            "Schulen verwalten",
            showSchoolManagement
        ),
        createActionCard(
            "Benutzerverwaltung",
            "Benutzer einladen und Schulzugehörigkeiten sowie Rollen verwalten.",
            "Benutzer verwalten",
            showUserManagement
        )
    );

    content.append(heading, stats, recentCard, actions);

    createPlatformLayout(content, {
        title: "Plattformverwaltung",
        activePage: "overview",
        onNavigate: {
            overview: showPlatformAdminDashboard,
            schools: showSchoolManagement,
            users: showUserManagement
        }
    });

    const { data: schools, error } = await supabase
        .from("schools")
        .select("id, name, slug, state, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("LUZ: Dashboard-Daten konnten nicht geladen werden:", error);
        recentList.textContent = "Die Dashboard-Daten konnten nicht geladen werden.";
        totalStat.querySelector(".luz-dashboard-stat-value").textContent = "–";
        activeStat.querySelector(".luz-dashboard-stat-value").textContent = "–";
        inactiveStat.querySelector(".luz-dashboard-stat-value").textContent = "–";
        return;
    }

    const allSchools = schools ?? [];
    const activeSchools = allSchools.filter((school) => school.state === "active");
    const inactiveSchools = allSchools.length - activeSchools.length;

    totalStat.querySelector(".luz-dashboard-stat-value").textContent =
        String(allSchools.length);
    activeStat.querySelector(".luz-dashboard-stat-value").textContent =
        String(activeSchools.length);
    inactiveStat.querySelector(".luz-dashboard-stat-value").textContent =
        String(inactiveSchools);

    recentList.replaceChildren();

    if (allSchools.length === 0) {
        recentList.textContent = "Bisher wurden noch keine Schulen angelegt.";
        return;
    }

    allSchools.slice(0, 5).forEach((school) => {
        const row = document.createElement("div");
        row.className = "luz-dashboard-school-row";

        const details = document.createElement("div");
        details.className = "luz-dashboard-school-details";

        const name = document.createElement("strong");
        name.textContent = school.name;

        const slug = document.createElement("span");
        slug.textContent = school.slug;

        details.append(name, slug);

        const meta = document.createElement("div");
        meta.className = "luz-dashboard-school-meta";

        const status = document.createElement("span");
        status.className = school.state === "active"
            ? "luz-status luz-status-active"
            : "luz-status luz-status-inactive";
        status.textContent = school.state === "active" ? "Aktiv" : school.state;

        const date = document.createElement("span");
        date.textContent = school.created_at
            ? new Intl.DateTimeFormat("de-DE", {
                dateStyle: "medium"
            }).format(new Date(school.created_at))
            : "–";

        meta.append(status, date);
        row.append(details, meta);
        recentList.appendChild(row);
    });
}
