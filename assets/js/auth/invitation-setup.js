import { supabase } from "../supabase/client.js";

export async function showInvitationSetup(user, onCompleted) {
    const { data: status, error: statusError } = await supabase.functions.invoke(
        "admin-user-management",
        {
            body: {
                action: "get_invitation_status"
            }
        }
    );

    if (statusError) {
        throw statusError;
    }

    if (!status?.has_pending_invitation) {
        return false;
    }

    const app = document.getElementById("app");
    const oldMain = app?.querySelector("main");

    if (!app || !oldMain) {
        throw new Error("Die Einrichtungsseite konnte nicht geöffnet werden.");
    }

    const main = document.createElement("main");
    main.className = "login-container";

    const card = document.createElement("section");
    card.className = "login-card";

    const heading = document.createElement("h1");
    heading.textContent = "Einladung annehmen";

    const description = document.createElement("p");
    description.textContent =
        "Ihre E-Mail-Adresse wurde bestätigt. Legen Sie jetzt ein persönliches Passwort für LUZ fest.";

    const form = document.createElement("form");
    form.className = "luz-school-form";

    const passwordLabel = document.createElement("label");
    passwordLabel.textContent = "Neues Passwort";

    const passwordInput = document.createElement("input");
    passwordInput.type = "password";
    passwordInput.autocomplete = "new-password";
    passwordInput.minLength = 10;
    passwordInput.required = true;
    passwordInput.placeholder = "Mindestens 10 Zeichen";

    const confirmLabel = document.createElement("label");
    confirmLabel.textContent = "Passwort wiederholen";

    const confirmInput = document.createElement("input");
    confirmInput.type = "password";
    confirmInput.autocomplete = "new-password";
    confirmInput.minLength = 10;
    confirmInput.required = true;
    confirmInput.placeholder = "Passwort erneut eingeben";

    const message = document.createElement("p");
    message.className = "luz-form-message";
    message.setAttribute("role", "status");

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Passwort festlegen und Einladung annehmen";

    form.append(
        passwordLabel,
        passwordInput,
        confirmLabel,
        confirmInput,
        submitButton,
        message
    );

    card.append(heading, description, form);
    main.appendChild(card);
    oldMain.replaceWith(main);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const password = passwordInput.value;
        const confirmation = confirmInput.value;

        if (password.length < 10) {
            message.textContent =
                "Das Passwort muss mindestens 10 Zeichen lang sein.";
            return;
        }

        if (password !== confirmation) {
            message.textContent = "Die Passwörter stimmen nicht überein.";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Einrichtung läuft ...";
        message.textContent = "";

        try {
            const { error: passwordError } = await supabase.auth.updateUser({
                password
            });

            if (passwordError) {
                throw passwordError;
            }

            const { data, error: acceptanceError } =
                await supabase.functions.invoke("admin-user-management", {
                    body: {
                        action: "accept_pending_invitations"
                    }
                });

            if (acceptanceError) {
                throw acceptanceError;
            }

            if (!data?.success) {
                throw new Error(
                    data?.error || "Die Einladung konnte nicht abgeschlossen werden."
                );
            }

            message.textContent =
                "Einladung angenommen. LUZ wird geöffnet.";

            passwordInput.value = "";
            confirmInput.value = "";

            await onCompleted(user);

        } catch (error) {
            console.error("LUZ: Einladung konnte nicht abgeschlossen werden:", error);

            message.textContent =
                error.message || "Die Einrichtung ist fehlgeschlagen. Bitte versuchen Sie es erneut.";

            submitButton.disabled = false;
            submitButton.textContent = "Erneut versuchen";
        }
    });

    return true;
}
