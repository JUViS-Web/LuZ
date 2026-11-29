import { supabase } from "../supabase/client.js";

export async function getUserSchools(userId) {
    if (!userId) {
        throw new Error("Keine Benutzer-ID vorhanden.");
    }

    const { data, error } = await supabase
        .from("school_memberships")
        .select(`
            id,
            school_id,
            role,
            state,
            schools!inner (
                id,
                name,
                slug,
                state
            )
        `)
        .eq("user_id", userId)
        .eq("state", "active")
        .eq("schools.state", "active");

    if (error) {
        console.error("Fehler beim Laden der Schulzugehörigkeiten:", error);
        throw new Error("Die Schulzugehörigkeiten konnten nicht geladen werden.");
    }

    return data.map((membership) => ({
        membershipId: membership.id,
        schoolId: membership.school_id,
        role: membership.role,
        school: membership.schools
    }));
}
