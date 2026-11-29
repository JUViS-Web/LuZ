import { supabase } from "../supabase/client.js";

export async function isPlatformAdmin(userId) {
    if (!userId) {
        return false;
    }

    const { data, error } = await supabase
        .from("platform_admins")
        .select("user_id")
        .eq("user_id", userId)
        .maybeSingle();

    if (error) {
        console.error(
            "LUZ: Plattformadministrator konnte nicht geprüft werden:",
            error
        );

        throw new Error(
            "Die Administratorberechtigung konnte nicht geprüft werden."
        );
    }

    return Boolean(data);
}
