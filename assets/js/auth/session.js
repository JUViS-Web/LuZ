import { supabase } from "../supabase/client.js";

let authSubscription = null;

export function initializeSessionManager(onSessionChange) {
    if (authSubscription) {
        return;
    }

    const { data } = supabase.auth.onAuthStateChange(
        (event, session) => {
            if (
                event === "INITIAL_SESSION" ||
                event === "SIGNED_IN" ||
                event === "SIGNED_OUT" ||
                event === "TOKEN_REFRESHED" ||
                event === "USER_UPDATED"
            ) {
                queueMicrotask(() => {
                    onSessionChange(session);
                });
            }
        }
    );

    authSubscription = data.subscription;
}

export async function signOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
        throw error;
    }
}

export async function getCurrentSession() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        throw error;
    }

    return data.session;
}
