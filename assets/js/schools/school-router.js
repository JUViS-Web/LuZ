import { getUserSchools } from "./school-access.js";

import {
    showSchoolSelection,
    showSchoolDashboard
} from "./school-selection.js";

export async function handleSchoolAccess(user) {
    if (!user?.id) {
        return;
    }

    try {
        const schools = await getUserSchools(user.id);

        if (schools.length === 0) {
            sessionStorage.removeItem("luz_active_school_id");
            sessionStorage.removeItem("luz_active_school_name");

            const message = document.getElementById("message");

            if (message) {
                message.textContent =
                    "Ihr Benutzerkonto ist noch keiner aktiven Schule zugeordnet. Bitte wenden Sie sich an die Administration.";
            }

            return;
        }

        const savedSchoolId = sessionStorage.getItem(
            "luz_active_school_id"
        );

        const savedMembership = schools.find(
            (membership) => membership.school.id === savedSchoolId
        );

        if (savedMembership) {
            showSchoolDashboard(savedMembership.school);
            return;
        }

        sessionStorage.removeItem("luz_active_school_id");
        sessionStorage.removeItem("luz_active_school_name");

        if (schools.length === 1) {
            const membership = schools[0];

            sessionStorage.setItem(
                "luz_active_school_id",
                membership.school.id
            );

            sessionStorage.setItem(
                "luz_active_school_name",
                membership.school.name
            );

            showSchoolDashboard(membership.school);
            return;
        }

        showSchoolSelection(schools);

    } catch (error) {
        console.error("LUZ: Schulzugriff fehlgeschlagen:", error);

        const message = document.getElementById("message");

        if (message) {
            message.textContent =
                "Die Schulzugehörigkeiten konnten nicht geladen werden.";
        }
    }
}
