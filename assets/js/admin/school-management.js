
import { supabase } from "../supabase/client.js";
import { isPlatformAdmin } from "./platform-admin.js";
import { createPlatformLayout } from "../layout/platform-layout.js";

function createSlug(value) {
    return value
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

export async function showSchoolManagement() {
    const { data: userData, error: userError } =
        await supabase.auth.getUser();

    if (userError || !userData.user) {
        alert("Bitte melden Sie sich erneut an.");
        return;
    }

    const allowed = await isPlatformAdmin(userData.user.id);

    if (!allowed) {
        alert("Zugriff verweigert.");
        return;
    }

    const content = document.createElement("div");
    content.className = "luz-school-management";

    const heading = document.createElement("h1");
    heading.textContent = "Schulverwaltung";

    const description = document.createElement("p");
    description.textContent =
        "Hier verwalten Sie alle Schulen der LUZ-Plattform.";

    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "luz-secondary-button";
    backButton.textContent = "← Zur Übersicht";

    backButton.addEventListener("click", () => {
        window.location.reload();
    });

    const createCard = document.createElement("section");
    createCard.className = "luz-card";

    const formHeading = document.createElement("h2");
    formHeading.textContent = "Neue Schule anlegen";

    const formDescription = document.createElement("p");
    formDescription.textContent =
        "Legen Sie hier eine neue Schule auf der LUZ-Plattform an.";

    const form = document.createElement("form");
    form.className = "luz-school-form";

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Name der Schule";

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "z. B. IGS Musterstadt";
    nameInput.required = true;
    nameInput.maxLength = 150;

    const slugLabel = document.createElement("label");
    slugLabel.textContent = "Technische Schulkennung";

    const slugInput = document.createElement("input");
    slugInput.type = "text";
    slugInput.required = true;
    slugInput.maxLength = 100;

    nameInput.addEventListener("input", () => {
        slugInput.value = createSlug(nameInput.value);
    });

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Schule anlegen";

    const message = document.createElement("p");
    message.className = "luz-form-message";

    form.append(
        nameLabel,
        nameInput,
        slugLabel,
        slugInput,
        submitButton,
        message
    );

    createCard.append(
        formHeading,
        formDescription,
        form
    );

    const listCard = document.createElement("section");
    listCard.className = "luz-card";

    const listHeading = document.createElement("h2");
    listHeading.textContent = "Vorhandene Schulen";

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.placeholder = "Schulen suchen ...";
    searchInput.className = "luz-school-search";

    const schoolList = document.createElement("div");
    schoolList.className = "luz-school-list";

    let schools = [];

    function renderSchools() {
        schoolList.replaceChildren();

        const searchTerm = searchInput.value
            .trim()
            .toLowerCase();

        const filteredSchools = schools.filter((school) =>
            school.name.toLowerCase().includes(searchTerm) ||
            school.slug.toLowerCase().includes(searchTerm)
        );

        if (filteredSchools.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = schools.length
                ? "Keine passende Schule gefunden."
                : "Es wurden noch keine Schulen angelegt.";

            schoolList.appendChild(empty);
            return;
        }

        const table = document.createElement("table");
        table.className = "luz-table";

        const thead = document.createElement("thead");
        const headerRow = document.createElement("tr");

        ["Schule", "Kennung", "Status"].forEach((label) => {
            const th = document.createElement("th");
            th.textContent = label;
            headerRow.appendChild(th);
        });

        thead.appendChild(headerRow);

        const tbody = document.createElement("tbody");

        filteredSchools.forEach((school) => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            nameCell.textContent = school.name;

            const slugCell = document.createElement("td");
            slugCell.textContent = school.slug;

            const statusCell = document.createElement("td");

            const status = document.createElement("span");
            status.className = school.state === "active"
                ? "luz-status luz-status-active"
                : "luz-status luz-status-inactive";

            status.textContent =
                school.state === "active" ? "Aktiv" : school.state;

            statusCell.appendChild(status);

            row.append(nameCell, slugCell, statusCell);
            tbody.appendChild(row);
        });

        table.append(thead, tbody);
        schoolList.appendChild(table);
    }

    async function loadSchools() {
        schoolList.textContent = "Schulen werden geladen ...";

        const { data, error } = await supabase
            .from("schools")
            .select("id, name, slug, state, created_at")
            .order("name");

        if (error) {
            console.error("LUZ: Schulen konnten nicht geladen werden:", error);
            schoolList.textContent =
                "Die Schulen konnten nicht geladen werden.";
            return;
        }

        schools = data ?? [];
        renderSchools();
    }

    searchInput.addEventListener("input", renderSchools);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = nameInput.value.trim();
        const slug = createSlug(slugInput.value);

        if (!name || !slug) {
            message.textContent =
                "Bitte geben Sie einen gültigen Schulnamen ein.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Wird angelegt ...";
        message.textContent = "";

        try {
            const { error } = await supabase
                .from("schools")
                .insert({
                    name,
                    slug,
                    state: "active"
                });

            if (error) {
                throw error;
            }

            message.textContent =
                "Die Schule wurde erfolgreich angelegt.";

            form.reset();
            await loadSchools();

        } catch (error) {
            console.error("LUZ: Schule konnte nicht angelegt werden:", error);

            message.textContent = error.code === "23505"
                ? "Diese Schulkennung ist bereits vergeben."
                : "Die Schule konnte nicht angelegt werden.";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Schule anlegen";
        }
    });

    content.append(
        heading,
        description,
        backButton,
        createCard,
        listCard
    );

    listCard.append(
        listHeading,
        searchInput,
        schoolList
    );

    
createPlatformLayout(content, {
    title: "Schulverwaltung",
    activePage: "schools",

    onNavigate: {
        overview: async () => {
            const { showPlatformAdminDashboard } =
                await import("./platform-admin-dashboard.js");

            showPlatformAdminDashboard();
        },

        users: async () => {
            const { showUserManagement } =
                await import("./user-management.js");

            await showUserManagement();
        }
    }
});

    await loadSchools();
}
