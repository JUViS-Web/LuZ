
export function initializeLoginForm() {
  const loginForm = document.getElementById("loginForm");
  const message = document.getElementById("message");

  if (!loginForm || !message) {
    return;
  }

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("email")?.value.trim() ?? "";
    const password = document.getElementById("password")?.value ?? "";

    message.textContent = "";

    if (!email || !password) {
      message.textContent = "Bitte füllen Sie alle Felder aus.";
      return;
    }

    if (!email.includes("@")) {
      message.textContent = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
      return;
    }

    message.textContent =
      "Die Anmeldung ist noch nicht aktiviert. Die sichere Verbindung mit Supabase folgt.";
  });
}
