import { supabase } from "./supabaseClient";

const params = new URLSearchParams(location.search);
const publicId = params.get('id');

const { data, error } = await supabase
  .from('tournaments')
  .select('*, cohorts(name), locations(name, address, city)')
  .eq('public_id', publicId)
  .single();

