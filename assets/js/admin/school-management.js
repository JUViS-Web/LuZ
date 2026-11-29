import { supabase } from "../supabase/client.js";
import { isPlatformAdmin } from "./platform-admin.js";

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

    const app = document.getElementById("app");
    const oldMain = app?.querySelector("main");

    if (!app || !oldMain) return;

    const main = document.createElement("main");
    main.className = "login-container";

    const card = document.createElement("section");
    card.className = "login-card";

    const heading = document.createElement("h1");
    heading.textContent = "Schulverwaltung";

    const description = document.createElement("p");
    description.textContent = "Schulen der LUZ-Plattform verwalten.";

    const form = document.createElement("form");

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

    form.append(
        nameLabel,
        nameInput,
        slugLabel,
        slugInput,
        submitButton,
        message
    );

    const listHeading = document.createElement("h2");
    listHeading.textContent = "Vorhandene Schulen";

    const schoolList = document.createElement("div");

    async function loadSchools() {
        schoolList.replaceChildren();

        const { data, error } = await supabase
            .from("schools")
            .select("id, name, slug, state, created_at")
            .order("name");

        if (error) {
            schoolList.textContent =
                "Schulen konnten nicht geladen werden.";
            console.error(error);
            return;
        }

        if (!data.length) {
            schoolList.textContent =
                "Es wurden noch keine Schulen angelegt.";
            return;
        }

        data.forEach((school) => {
            const item = document.createElement("div");

            const title = document.createElement("strong");
            title.textContent = school.name;

            const details = document.createElement("p");
            details.textContent =
                `Kennung: ${school.slug} · Status: ${school.state}`;

            item.append(title, details);
            schoolList.appendChild(item);
        });
    }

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
        submitButton.textContent = "Schule wird angelegt ...";
        message.textContent = "";

        const { error } = await supabase
            .from("schools")
            .insert({
                name,
                slug,
                state: "active"
            });

        if (error) {
            console.error("LUZ: Schule konnte nicht angelegt werden:", error);

            message.textContent =
                error.code === "23505"
                    ? "Diese Schulkennung ist bereits vergeben."
                    : "Die Schule konnte nicht angelegt werden.";

        } else {
            message.textContent = "Die Schule wurde erfolgreich angelegt.";
            form.reset();
            await loadSchools();
        }

        submitButton.disabled = false;
        submitButton.textContent = "Schule anlegen";
    });

    card.append(
        heading,
        description,
        form,
        listHeading,
        schoolList
    );

    main.appendChild(card);
    oldMain.replaceWith(main);

    await loadSchools();
}
