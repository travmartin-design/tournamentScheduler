import { supabase } from './supabaseClient.js';
const { data, error } = await supabase.from('seasons').select('*');
console.log(data, error);