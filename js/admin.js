// 1. Imports

import { supabase } from './supabaseClient.js';
import { friendlyError } from './errors.js';
import { formatDate, formatTime } from './format.js';
import { buildTournamentCard } from './cards.js';
import { getMyRole } from './auth.js';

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

const tournamentsTableBody = document.querySelector('#tournamentsTableBody');
const addTournamentForm = document.querySelector('#addTournamentForm');
const addTournamentKind = document.querySelector('#addTournamentKind');
const addTournamentMaxSets = document.querySelector('#addTournamentMaxSets');
const addTournamentSeason = document.querySelector('#addTournamentSeason');
const addTournamentDate = document.querySelector('#addTournamentDate');
const addTournamentDateLabel = document.querySelector('#addTournamentDateLabel');
const addTournamentCohort = document.querySelector('#addTournamentCohort');
const addTournamentLocation = document.querySelector('#addTournamentLocation');
const addTournamentStartTime = document.querySelector('#addTournamentStartTime');
const addTournamentEndTime = document.querySelector('#addTournamentEndTime');
const addTournamentMessage = document.querySelector('#addTournamentMessage');

const addTeamForm = document.querySelector('#addTeamForm');
const addTeamName = document.querySelector('#addTeamName');
const addTeamSeason = document.querySelector('#addTeamSeason');
const addTeamCohort = document.querySelector('#addTeamCohort');
const addTeamClub = document.querySelector('#addTeamClub');
const addTeamCoach = document.querySelector('#addTeamCoach');
const addTeamAssistantCoach = document.querySelector('#addTeamAssistantCoach');
const addTeamAdministrator = document.querySelector('#addTeamAdministrator');
const addTeamMessage = document.querySelector('#addTeamMessage');

const tabButtons = document.querySelectorAll('.tabs button');
const tabSections = document.querySelectorAll('main > section');

const editTeamDialog = document.querySelector('#editTeamDialog');
const editTeamForm = document.querySelector('#editTeamForm');
const editTeamName = document.querySelector('#editTeamName');
const editTeamSeason = document.querySelector('#editTeamSeason');
const editTeamCohort = document.querySelector('#editTeamCohort');
const editTeamClub = document.querySelector('#editTeamClub');
const editTeamCoach = document.querySelector('#editTeamCoach');
const editTeamAssistantCoach = document.querySelector('#editTeamAssistantCoach');
const editTeamAdministrator = document.querySelector('#editTeamAdministrator');
const editTeamMessage = document.querySelector('#editTeamMessage');
const editTeamCancel = document.querySelector('#editTeamCancel');

const editTournamentDialog = document.querySelector('#editTournamentDialog');
const editTournamentForm = document.querySelector('#editTournamentForm');
const editTournamentKind = document.querySelector('#editTournamentKind');
const editTournamentMaxSets = document.querySelector('#editTournamentMaxSets');
const editTournamentSeason = document.querySelector('#editTournamentSeason');
const editTournamentDate = document.querySelector('#editTournamentDate');
const editTournamentCohort = document.querySelector('#editTournamentCohort');
const editTournamentLocation = document.querySelector('#editTournamentLocation');
const editTournamentStartTime = document.querySelector('#editTournamentStartTime');
const editTournamentEndTime = document.querySelector('#editTournamentEndTime');
const editTournamentMessage = document.querySelector('#editTournamentMessage');
const editTournamentCancel = document.querySelector('#editTournamentCancel');

const tournamentCards = document.querySelector('#tournamentCards');

let currentTeam = null;
let currentTournament = null;

// 3. Functions

function openEditTournamentDialog(tournament) {
    currentTournament = tournament;
    editTournamentMessage.textContent = '';

    editTournamentKind.value = tournament.kind;
    editTournamentMaxSets.value = tournament.max_sets;
    editTournamentSeason.value = tournament.season_id;
    editTournamentDate.value = tournament.date ?? '';
    editTournamentCohort.value = tournament.cohort_id;
    editTournamentLocation.value = tournament.location_id ?? '';
    editTournamentStartTime.value = tournament.start_time.slice(0, 5);
    editTournamentEndTime.value = tournament.end_time.slice(0, 5);
    editTournamentDate.disabled = tournament.kind === 'season';
    editTournamentDialog.showModal();
}

async function deleteTournament(tournament) {
    if (!confirm('Delete ' + tournament.cohorts.name + ' on ' + (tournament.date ?? 'season') + '?')) return;
    const { error } = await supabase.from('tournaments').delete().eq('id', tournament.id);
    if (error) {
        addTournamentMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        await loadTournaments();
        addTournamentMessage.textContent = 'Tournament deleted.';
    }
}

async function loadTeams() {
    const { data, error } = await supabase
        .from('teams')
        .select('*, seasons(name), cohorts(name, sort_order)')
        .order('name');
    if (error) {
        addTeamMessage.textContent = 'Error loading teams.';
        console.error(error);
        return;
    }

    data.sort((a, b) => a.cohorts.sort_order - b.cohorts.sort_order || a.name.localeCompare(b.name));
    teamsTableBody.replaceChildren();

    for (const team of data) {
        const tableRow = document.createElement('tr');

        const nameCell = document.createElement('td');
        nameCell.textContent = team.name;
        tableRow.append(nameCell);

        const cohortCell = document.createElement('td');
        cohortCell.textContent = team.cohorts.name;
        tableRow.append(cohortCell);

        const seasonCell = document.createElement('td');
        seasonCell.textContent = team.seasons.name;
        tableRow.append(seasonCell);

        const clubCell = document.createElement('td');
        clubCell.textContent = team.club_name;
        tableRow.append(clubCell);

        const actionsCell = document.createElement('td');
        const editButton = document.createElement('button');
        editButton.className = 'iconButton';
        editButton.textContent = '✏️';
        editButton.title = 'Edit team';
        editButton.setAttribute('aria-label', 'Edit team');

        editButton.addEventListener('click', () => {
            currentTeam = team;
            editTeamMessage.textContent = '';

            editTeamName.value = team.name;
            editTeamSeason.value = team.season_id;
            editTeamCohort.value = team.cohort_id;
            editTeamClub.value = team.club_name ?? '';
            editTeamCoach.value = team.coach ?? '';
            editTeamAssistantCoach.value = team.assistant_coach ?? '';
            editTeamAdministrator.value = team.administrator ?? '';

            editTeamDialog.showModal();
        });

        actionsCell.append(editButton);
        tableRow.append(actionsCell);

        teamsTableBody.append(tableRow);
    }
}

async function loadSeasons() {
    const { data, error } = await supabase.from('seasons').select('*').order('name');
    if (error) {
        seasonsTableBody.textContent = 'Error loading seasons.';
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
        locationsTableBody.textContent = 'Error loading locations.';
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
        deleteButton.textContent = 'Delete';
        deleteCell.append(deleteButton);
        tableRow.append(deleteCell);

        deleteButton.addEventListener('click', async () => {
            if (!confirm('Delete ' + loc.name + '?')) return;
            const { error } = await supabase.from('locations').delete().eq('id', loc.id);
            if (error) {
                addLocationMessage.textContent = friendlyError(error);
                console.error(error);
            } else {
                await loadLocations();
                addLocationMessage.textContent = 'Location deleted.';
            }
        });

        locationsTableBody.append(tableRow);
    }
}

async function loadTournaments() {
    const { data, error } = await supabase
        .from('tournaments')
        .select('*, seasons(name), cohorts(name), locations(name)')
        .order('date');
    if (error) {
        tournamentsTableBody.textContent = 'Error loading tournaments.';
        console.error(error);
        return;
    }

    tournamentsTableBody.replaceChildren();

    for (const tournament of data) {
        const tableRow = document.createElement('tr');

        const seasonCell = document.createElement('td');
        seasonCell.textContent = tournament.seasons.name;
        tableRow.append(seasonCell);

        const kindCell = document.createElement('td');
        kindCell.textContent = tournament.kind === 'season' ? 'Season' : 'Tournament';
        tableRow.append(kindCell);

        const dateCell = document.createElement('td');
        dateCell.textContent = formatDate(tournament.date);
        tableRow.append(dateCell);

        const cohortCell = document.createElement('td');
        cohortCell.textContent = tournament.cohorts.name;
        tableRow.append(cohortCell);

        const locationCell = document.createElement('td');
        locationCell.textContent = tournament.locations?.name ?? '';
        tableRow.append(locationCell);

        const startTimeCell = document.createElement('td');
        startTimeCell.textContent = formatTime(tournament.start_time);
        tableRow.append(startTimeCell);

        const endTimeCell = document.createElement('td');
        endTimeCell.textContent = formatTime(tournament.end_time);
        tableRow.append(endTimeCell);

        const linksCell = document.createElement('td');
        const viewLink = document.createElement('a');
        viewLink.href = 'tournament.html?id=' + tournament.public_id;
        viewLink.textContent = 'View';
        viewLink.target = '_blank';

        const manageLink = document.createElement('a');
        manageLink.href = 'manage.html?id=' + tournament.id;
        manageLink.textContent = 'Manage';
        manageLink.target = '_blank';

        linksCell.append(manageLink, ' | ', viewLink);
        tableRow.append(linksCell);

        const actionsCell = document.createElement('td');

        const deleteButton = document.createElement('button');
        deleteButton.className = 'iconButton';
        deleteButton.textContent = '🗑️';
        deleteButton.title = 'Delete tournament';

        const editButton = document.createElement('button');
        editButton.className = 'iconButton';
        editButton.textContent = '✏️';
        editButton.title = 'Edit tournament';

        editButton.addEventListener('click', () => openEditTournamentDialog(tournament));
        deleteButton.addEventListener('click', () => deleteTournament(tournament));

        actionsCell.append(editButton, deleteButton);
        tableRow.append(actionsCell);

        tournamentCards.append(buildTournamentCard(tournament, openEditTournamentDialog, deleteTournament));

        tournamentsTableBody.append(tableRow);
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

function showTab(sectionId) {
    for (const section of tabSections) {
        section.hidden = section.id !== sectionId;
    }
    for (const button of tabButtons) {
        button.classList.toggle('active', button.dataset.tab === sectionId);
    }

    const activeButton = document.querySelector('.tabs button.active');
    const indicator = document.querySelector('.tabIndicator');
    indicator.style.left = activeButton.offsetLeft + 'px';
    indicator.style.width = activeButton.offsetWidth + 'px';
}

// 4. What runs when the page loads

const {
    data: { session },
} = await supabase.auth.getSession();
const role = await getMyRole();

if (role !== 'admin') {
    location.replace(role === 'convenor' ? 'convenor.html' : 'login.html');
} else {
    lblLoggedInUser.textContent = 'Logged in as ' + session.user.email;
    await fillSelect(addTournamentSeason, 'seasons');
    await fillSelect(addTournamentCohort, 'cohorts');
    await fillSelect(addTournamentLocation, 'locations');
    await fillSelect(addTeamSeason, 'seasons');
    await fillSelect(addTeamCohort, 'cohorts');
    await fillSelect(editTeamSeason, 'seasons');
    await fillSelect(editTeamCohort, 'cohorts');
    await fillSelect(editTournamentSeason, 'seasons');
    await fillSelect(editTournamentCohort, 'cohorts');
    await fillSelect(editTournamentLocation, 'locations');
    await loadSeasons();
    await loadLocations();
    await loadTournaments();
    await loadTeams();
    document.body.classList.remove('loading');
    showTab('tabTournaments');
}

logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    location.href = 'login.html';
});

// 5. Listeners

addSeasonForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const seasonName = addSeasonName.value.trim();
    if (seasonName === '') {
        addSeasonMessage.textContent = 'Please enter a season name.';
        return;
    }
    const { error } = await supabase.from('seasons').insert({ name: seasonName });
    if (error) {
        addSeasonMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addSeasonMessage.textContent = 'Season added.';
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

    if (
        locationName === '' ||
        locationAddress === '' ||
        locationCity === '' ||
        locationProvince === '' ||
        locationPostalCode === '' ||
        locationCourts === 0 ||
        locationMapLink === ''
    ) {
        addLocationMessage.textContent = 'Please fill in the required fields.';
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
    });

    if (error) {
        addLocationMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addLocationMessage.textContent = 'Location added.';
        addLocationForm.reset();
        await loadLocations();
    }
});

addTournamentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const tournamentKind = addTournamentKind.value;
    const tournamentMaxSets = Number(addTournamentMaxSets.value);
    const tournamentSeason = Number(addTournamentSeason.value);
    const tournamentDate = addTournamentDate.value || null;
    const tournamentCohort = Number(addTournamentCohort.value);
    const tournamentLocation = Number(addTournamentLocation.value) || null;
    const tournamentStartTime = addTournamentStartTime.value;
    const tournamentEndTime = addTournamentEndTime.value;

    if (tournamentEndTime <= tournamentStartTime) {
        addTournamentMessage.textContent = 'End time must be later than start time.';
        return;
    }

    const { error } = await supabase.from('tournaments').insert({
        kind: tournamentKind,
        max_sets: tournamentMaxSets,
        season_id: tournamentSeason,
        date: tournamentDate,
        cohort_id: tournamentCohort,
        location_id: tournamentLocation,
        start_time: tournamentStartTime,
        end_time: tournamentEndTime,
    });

    if (error) {
        addTournamentMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addTournamentMessage.textContent = 'Tournament added.';
        addTournamentForm.reset();
        addTournamentDate.disabled = false;
        await loadTournaments();
    }
});

for (const button of tabButtons) {
    button.addEventListener('click', () => showTab(button.dataset.tab));
}

addTeamForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    addTeamMessage.textContent = '';
    const teamName = addTeamName.value.trim();
    const teamSeason = Number(addTeamSeason.value);
    const teamCohort = Number(addTeamCohort.value);
    const teamClub = addTeamClub.value || null;
    const teamCoach = addTeamCoach.value || null;
    const teamAssistantCoach = addTeamAssistantCoach.value || null;
    const teamAdministrator = addTeamAdministrator.value || null;

    if (teamName === '') {
        addTeamMessage.textContent = 'You cannot add a team without a name.';
        return;
    }

    const { error } = await supabase.from('teams').insert({
        name: teamName,
        cohort_id: teamCohort,
        season_id: teamSeason,
        club_name: teamClub,
        coach: teamCoach,
        assistant_coach: teamAssistantCoach,
        administrator: teamAdministrator,
    });

    if (error) {
        addTeamMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    addTeamForm.reset();
    await loadTeams();
});

editTeamForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    editTeamMessage.textContent = '';

    const teamName = editTeamName.value.trim();
    if (teamName === '') {
        editTeamMessage.textContent = 'You cannot save a team without a name.';
        return;
    }

    const { error } = await supabase
        .from('teams')
        .update({
            name: teamName,
            season_id: Number(editTeamSeason.value),
            cohort_id: Number(editTeamCohort.value),
            club_name: editTeamClub.value || null,
            coach: editTeamCoach.value || null,
            assistant_coach: editTeamAssistantCoach.value || null,
            administrator: editTeamAdministrator.value || null,
        })
        .eq('id', currentTeam.id);

    if (error) {
        editTeamMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    editTeamDialog.close();
    await loadTeams();
});

editTeamCancel.addEventListener('click', () => editTeamDialog.close());

editTournamentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    editTournamentMessage.textContent = '';

    const tournamentKind = editTournamentKind.value;
    const tournamentMaxSets = Number(editTournamentMaxSets.value);
    const tournamentSeason = Number(editTournamentSeason.value);
    const tournamentDate = tournamentKind === 'season' ? null : editTournamentDate.value || null;
    const tournamentCohort = Number(editTournamentCohort.value);
    const tournamentLocation = editTournamentLocation.value ? Number(editTournamentLocation.value) : null;
    const tournamentStartTime = editTournamentStartTime.value;
    const tournamentEndTime = editTournamentEndTime.value;

    if (tournamentEndTime <= tournamentStartTime) {
        editTournamentMessage.textContent = 'End time must be later than start time.';
        return;
    }

    const { error } = await supabase
        .from('tournaments')
        .update({
            kind: tournamentKind,
            max_sets: tournamentMaxSets,
            season_id: tournamentSeason,
            date: tournamentDate,
            cohort_id: tournamentCohort,
            location_id: tournamentLocation,
            start_time: tournamentStartTime,
            end_time: tournamentEndTime,
        })
        .eq('id', currentTournament.id);

    if (error) {
        editTournamentMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    editTournamentDialog.close();
    await loadTournaments();
});

editTournamentCancel.addEventListener('click', () => editTournamentDialog.close());

editTournamentKind.addEventListener('change', () => {
    const isSeason = editTournamentKind.value === 'season';
    editTournamentDate.disabled = isSeason;
    if (isSeason) editTournamentDate.value = '';
});

addTournamentKind.addEventListener('change', () => {
    const isSeason = addTournamentKind.value === 'season';
    addTournamentDate.disabled = isSeason;
    if (isSeason) addTournamentDate.value = '';
});
