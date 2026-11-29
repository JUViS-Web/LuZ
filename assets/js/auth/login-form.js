
import { supabase } from "../supabase/client.js";

export function initializeLoginForm() {
  const loginForm = document.getElementById("loginForm");
  const message = document.getElementById("message");

  if (!loginForm || !message) {
    return;
  }

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email")?.value.trim() ?? "";
    const password = document.getElementById("password")?.value ?? "";
    const submitButton = loginForm.querySelector('button[type="submit"]');

    message.textContent = "";

    if (!email || !password) {
      message.textContent = "Bitte füllen Sie alle Felder aus.";
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Anmeldung läuft ...";

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        throw error;
      }

      if (!data.user) {
        throw new Error("Anmeldung konnte nicht abgeschlossen werden.");
      }

      message.textContent = "Anmeldung erfolgreich. Sitzung wird vorbereitet.";

      console.log("LUZ: Anmeldung erfolgreich.");

    } catch (error) {
      console.error("LUZ-Anmeldung fehlgeschlagen:", error.message);

      message.textContent =
        "Anmeldung fehlgeschlagen. Bitte überprüfen Sie Ihre Zugangsdaten.";

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Anmelden";
    }
  });
}
