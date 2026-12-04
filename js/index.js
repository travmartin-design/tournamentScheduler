import { supabase } from './supabaseClient.js';
const { data, error } = await supabase.from('seasons').select('*');
console.log(data, error);

const seasons = document.querySelector('#listSeasons');
if (error) {
    seasons.textContent = "Couldn't load seasons";
    console.error(error);
} else {
    for (const season of data) {
        const item = document.createElement('li');
        item.textContent = season.name;
        seasons.append(item);
    }
}
