import { getUserSchools } from "./school-access.js";

export async function handleSchoolAccess(user) {
    const message = document.getElementById("message");

    if (!user?.id) {
        return;
    }

    try {
        const schools = await getUserSchools(user.id);

        if (schools.length === 0) {
            message.textContent =
                "Ihr Benutzerkonto ist noch keiner aktiven Schule zugeordnet. Bitte wenden Sie sich an die Administration.";
            return;
        }

        if (schools.length === 1) {
            const school = schools[0];

            console.log("LUZ: Schule automatisch ausgewählt:", school.school.name);

            message.textContent =
                `Angemeldet bei ${school.school.name}. Das Dashboard wird vorbereitet.`;

            return;
        }

        console.log("LUZ: Mehrere Schulen gefunden:", schools);

        message.textContent =
            "Mehrere Schulen gefunden. Die Schulauswahl wird vorbereitet.";

    } catch (error) {
        console.error("LUZ: Schulzugriff fehlgeschlagen:", error);

        message.textContent =
            "Die Schulzugehörigkeiten konnten nicht geladen werden.";
    }
}
