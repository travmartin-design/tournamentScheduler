// 1. Imports

import { supabase } from './supabaseClient.js';
import { friendlyError } from './errors.js';

// 2. Page elements

const lblLoggedInUser = document.querySelector('#lblLoggedInUser');
const logoutButton = document.querySelector('#logoutButton');

const seasonsTableBody = document.querySelector('#seasonsTableBody');
const addSeasonForm = document.querySelector('#addSeasonForm');
const addSeasonName = document.querySelector('#addSeasonName');
const addSeasonMessage = document.querySelector('#addSeasonMessage');

const locationsTableBody = document.querySelector('#locationsTableBody');
const addLocationForm = document.querySelector('#addLocationForm');
const addLocationName = document.querySelector('#addLocationName');
const addLocationAddress = document.querySelector('#addLocationAddress');
const addLocationCity = document.querySelector('#addLocationCity');
const addLocationProvince = document.querySelector('#addLocationProvince');
const addLocationPostalCode = document.querySelector('#addLocationPostalCode');
const addLocationCourts = document.querySelector('#addLocationCourts');
const addLocationMapLink = document.querySelector('#addLocationMapLink');
const addLocationParking = document.querySelector('#addLocationParking');
const addLocationDoorAccess = document.querySelector('#addLocationDoorAccess');
const addLocationMessage = document.querySelector('#addLocationMessage');

const tournamentsTableBody = document.querySelector('#tournamentsTableBody')
const tournamentSeason = document.querySelector('#addTournamentSeason');
const tournamentCohort = document.querySelector('#addTournamentCohort');
const tournamentLocation = document.querySelector('#addTournamentLocation');



// 3. Functions

async function loadSeasons() {
    const { data, error } = await supabase.from('seasons').select('*').order('name');
    if (error) {
        seasonsTableBody.textContent = "Error loading seasons.";
        console.error(error);
        return;
    }

    seasonsTableBody.replaceChildren();

    for (const season of data) {
        const tableRow = document.createElement('tr');
        const tableCell = document.createElement('td');
        tableCell.textContent = season.name;
        tableRow.append(tableCell);
        seasonsTableBody.append(tableRow);


    }
}

async function loadLocations() {
    const { data, error } = await supabase.from('locations').select('*').order('name');
    if (error) {
        locationsTableBody.textContent = "Error loading locations.";
        console.error(error);
        return;
    }

    locationsTableBody.replaceChildren();

    for (const loc of data) {
        const tableRow = document.createElement('tr');
        
        const nameCell = document.createElement('td');
        nameCell.textContent = loc.name;
        tableRow.append(nameCell);

        const addressCell = document.createElement('td');
        addressCell.textContent = loc.address;
        tableRow.append(addressCell);

        const cityCell = document.createElement('td');
        cityCell.textContent = loc.city;
        tableRow.append(cityCell);

        const provinceCell = document.createElement('td');
        provinceCell.textContent = loc.province;
        tableRow.append(provinceCell);

        const postalCodeCell = document.createElement('td');
        postalCodeCell.textContent = loc.postalcode;
        tableRow.append(postalCodeCell);

        const courtsCell = document.createElement('td');
        courtsCell.textContent = loc.numberofcourts;
        tableRow.append(courtsCell);

        const deleteCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.textContent = "Delete";
        deleteCell.append(deleteButton);
        tableRow.append(deleteCell);

        deleteButton.addEventListener('click', async () => {
            if (!confirm('Delete ' + loc.name + '?')) return;
            const { error } = await supabase.from('locations').delete().eq('id',loc.id);
            if (error) {
                addLocationMessage.textContent = friendlyError(error);
                console.error(error);
            } else {
                await loadLocations();
                addLocationMessage.textContent = "Location deleted.";
            }
        });

        locationsTableBody.append(tableRow);


    }
}

async function fillSelect(selectElement, tableName) {
    const { data, error } = await supabase.from(tableName).select('id, name').order('name');
    if (error) {
        console.error(error);
        return;
    }

    selectElement.replaceChildren();

    for (const row of data) {
        const option = document.createElement('option');
        option.value = row.id;
        option.textContent = row.name;
        selectElement.append(option);
    }    

    // loop: create an option for each row
}

// 4. What runs when the page loads 

const { data: { session } } = await supabase.auth.getSession();

if (!session) {
    location.href = 'login.html';
} else {
    lblLoggedInUser.textContent = "Logged in as " + session.user.email;
    await fillSelect(addTournamentSeason, 'seasons');
    await fillSelect(addTournamentCohort, 'cohorts');
    await fillSelect(addTournamentLocation, 'locations');  
    await loadSeasons();
    await loadLocations();
}



logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});

// 5. Listeners

addSeasonForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const seasonName = addSeasonName.value.trim();
    if (seasonName === "") {
        addSeasonMessage.textContent = "Please enter a season name.";
        return;
    }
    const { error } = await supabase.from('seasons').insert({ name: seasonName });
    if (error) {
        addSeasonMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addSeasonMessage.textContent = "Season added.";
        addSeasonForm.reset();
        await loadSeasons();
    }

});

addLocationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const locationName = addLocationName.value.trim();
    const locationAddress = addLocationAddress.value.trim();
    const locationCity = addLocationCity.value.trim();
    const locationProvince = addLocationProvince.value.trim();
    const locationPostalCode = addLocationPostalCode.value.trim();
    const locationCourts = Number(addLocationCourts.value);
    const locationMapLink = addLocationMapLink.value.trim();
    const locationParking = addLocationParking.value.trim() || null;
    const locationDoorAccess = addLocationDoorAccess.value.trim() || null;

    if (locationName === "" || locationAddress === "" || locationCity === "" || locationProvince === "" || locationPostalCode === "" ||
        locationCourts === 0 || locationMapLink === "") {
        addLocationMessage.textContent = "Please fill in the required fields.";
        return;
    }

    const { error } = await supabase.from('locations').insert({
        name: locationName,
        address: locationAddress,
        city: locationCity,
        province: locationProvince,
        postalcode: locationPostalCode,
        numberofcourts: locationCourts,
        map: locationMapLink,
        parking: locationParking,
        dooraccess: locationDoorAccess,
    })

    if (error) {
        addLocationMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addLocationMessage.textContent = "Location added.";
        addLocationForm.reset();
        await loadLocations();

    }

});