import { supabase } from './supabaseClient.js';

export async function getMyRole() {
    const {
        data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
        return null;
    }

    const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', session.user.id)
        .maybeSingle();

    if (error) {
        console.error(error);
        return null;
    }
    return data?.role ?? null;
}
