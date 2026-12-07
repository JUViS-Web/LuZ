
import { supabase } from "../supabase/client.js";
import { isPlatformAdmin } from "./platform-admin.js";
import { createPlatformLayout } from "../layout/platform-layout.js";

export async function showUserManagement() {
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
    heading.textContent = "Benutzerverwaltung";

    const description = document.createElement("p");
    description.textContent =
        "Laden Sie Benutzer ein und weisen Sie ihnen eine Schule und Rolle zu.";

    const card = document.createElement("section");
    card.className = "luz-card";

    const cardHeading = document.createElement("h2");
    cardHeading.textContent = "Neuen Benutzer einladen";

    const form = document.createElement("form");
    form.className = "luz-school-form";

    const emailLabel = document.createElement("label");
    emailLabel.textContent = "E-Mail-Adresse";

    const emailInput = document.createElement("input");
    emailInput.type = "email";
    emailInput.placeholder = "name@schule.de";
    emailInput.required = true;

    const schoolLabel = document.createElement("label");
    schoolLabel.textContent = "Schule";

    const schoolSelect = document.createElement("select");
    schoolSelect.required = true;

    const schoolPlaceholder = document.createElement("option");
    schoolPlaceholder.value = "";
    schoolPlaceholder.textContent = "Schule auswählen";
    schoolSelect.appendChild(schoolPlaceholder);

    const roleLabel = document.createElement("label");
    roleLabel.textContent = "Benutzerrolle";

    const roleSelect = document.createElement("select");
    roleSelect.required = true;

    const roles = [
        { value: "school_admin", label: "Schuladministrator" },
        { value: "teacher", label: "Lehrkraft" },
        { value: "staff", label: "Mitarbeiter" },
        { value: "counselor", label: "Beratung / Unterstützung" }
    ];

    roles.forEach((role) => {
        const option = document.createElement("option");
        option.value = role.value;
        option.textContent = role.label;
        roleSelect.appendChild(option);
    });

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Einladung versenden";

    const message = document.createElement("p");
    message.className = "luz-form-message";

    form.append(
        emailLabel,
        emailInput,
        schoolLabel,
        schoolSelect,
        roleLabel,
        roleSelect,
        submitButton,
        message
    );

    card.append(cardHeading, form);

    content.append(heading, description, card);

    
createPlatformLayout(content, {
    title: "Benutzerverwaltung",
    activePage: "users",

    onNavigate: {
        overview: async () => {
            const { showPlatformAdminDashboard } =
                await import("./platform-admin-dashboard.js");

            showPlatformAdminDashboard();
        },

        schools: async () => {
            const { showSchoolManagement } =
                await import("./school-management.js");

            await showSchoolManagement();
        }
    }
});

    schoolSelect.disabled = true;
    submitButton.disabled = true;
    message.textContent = "Schulen werden geladen ...";

    const { data: schools, error: schoolsError } = await supabase
        .from("schools")
        .select("id, name")
        .eq("state", "active")
        .order("name");

    if (schoolsError) {
        console.error("LUZ: Schulen konnten nicht geladen werden:", schoolsError);
        message.textContent = "Die Schulen konnten nicht geladen werden.";
        return;
    }

    if (!schools || schools.length === 0) {
        message.textContent = "Es sind noch keine aktiven Schulen vorhanden.";
        return;
    }

    schools.forEach((school) => {
        const option = document.createElement("option");
        option.value = school.id;
        option.textContent = school.name;
        schoolSelect.appendChild(option);
    });

    schoolSelect.disabled = false;
    submitButton.disabled = false;
    message.textContent = "";

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const email = emailInput.value.trim().toLowerCase();
        const schoolId = schoolSelect.value;
        const role = roleSelect.value;

        if (!email || !schoolId || !role) {
            message.textContent =
                "Bitte füllen Sie alle Felder aus.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Einladung wird versendet ...";
        message.textContent = "";

        try {
            const { data, error } = await supabase.functions.invoke(
                "admin-user-management",
                {
                    body: {
                        action: "invite_user",
                        email,
                        school_id: schoolId,
                        role
                    }
                }
            );

            if (error) {
                throw error;
            }

            if (!data?.success) {
                throw new Error(
                    data?.error || "Die Einladung konnte nicht versendet werden."
                );
            }

            message.textContent = data.existing_user
                ? `Das bestehende Benutzerkonto ${email} wurde der Schule ${data.school} zugeordnet.`
                : `Einladung für ${email} an ${data.school} wurde versendet.`;

            form.reset();

        } catch (error) {
            console.error("LUZ: Benutzereinladung fehlgeschlagen:", error);

            message.textContent =
                error.message || "Die Einladung ist fehlgeschlagen.";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Einladung versenden";
        }
    });
}
