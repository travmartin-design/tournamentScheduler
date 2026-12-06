import { supabase } from './supabaseClient.js';

const params = new URLSearchParams(location.search);
const publicId = params.get('id');

const tournamentTitle = document.querySelector('#tournamentTitle');
const tournamentDetails = document.querySelector('#tournamentDetails');
const tournamentBody = document.querySelector('#tournamentBody');

const { data, error } = await supabase
    .from('tournaments')
    .select('*, cohorts(name), locations(name, address, city)')
    .eq('public_id', publicId)
    .single();

if (error) {
    tournamentTitle.textContent = 'Tournament not found.';
    console.error(error);
} else {
    tournamentTitle.textContent = 'Maverick RTC Invitational – ' + data.cohorts.name;
    tournamentDetails.textContent =
        data.date + ' · ' + data.start_time.slice(0, 5) + '–' + data.end_time.slice(0, 5) +
        ' · ' + data.locations.name + ', ' + data.locations.address + ', ' + data.locations.city;
}

