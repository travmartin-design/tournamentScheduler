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
const addTournamentForm = document.querySelector('#addTournamentForm');
const addTournamentSeason = document.querySelector('#addTournamentSeason');
const addTournamentDate = document.querySelector('#addTournamentDate');
const addTournamentCohort = document.querySelector('#addTournamentCohort');
const addTournamentLocation = document.querySelector('#addTournamentLocation');
const addTournamentStartTime = document.querySelector('#addTournamentStartTime');
const addTournamentEndTime = document.querySelector('#addTournamentEndTime');
const addTournamentMessage = document.querySelector('#addTournamentMessage');

const selectTournament = document.querySelector('#selectTournament');

const matchesTableBody = document.querySelector('#matchesTableBody');
const addMatchForm = document.querySelector('#addMatchForm');
const addMatchHome = document.querySelector('#addMatchHome');
const addMatchAway = document.querySelector('#addMatchAway');
const addMatchPool = document.querySelector('#addMatchPool');
const addMatchTime = document.querySelector('#addMatchTime');
const addMatchCourt = document.querySelector('#addMatchCourt');
const addMatchStage = document.querySelector('#addMatchStage');
const addMatchNote = document.querySelector('#addMatchLabel');
const addMatchMessage = document.querySelector('#addMatchMessage');

const tabButtons = document.querySelectorAll('.tabs button');
const tabSections = document.querySelectorAll('main > section');

const scoreDialog = document.querySelector('#scoreDialog');
const scoreForm = document.querySelector('#scoreForm');
const scoreHomeName = document.querySelector('#scoreHomeName');
const scoreAwayName = document.querySelector('#scoreAwayName');
const scoreMessage = document.querySelector('#scoreMessage');
const scoreCancel = document.querySelector('#scoreCancel');

const publicLink = document.querySelector('#publicLink')

const registrationsTableBody = document.querySelector('#registrationsTable tbody');
const addRegistrationForm = document.querySelector('#addRegistrationForm');
const addRegistrationTeam = document.querySelector('#addRegistrationTeam');
const registrationMessage = document.querySelector('#registrationMessage');



let currentMatch = null;


// 3. Functions

function formatTime(time) {
    if (!time) return '';
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString('en-CA', { hour: 'numeric', minute: '2-digit' });
}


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
            const { error } = await supabase.from('locations').delete().eq('id', loc.id);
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

async function loadTournaments() {
    const { data, error } = await supabase.from('tournaments').select('*, seasons(name), cohorts(name), locations(name)').order('date');
    if (error) {
        tournamentsTableBody.textContent = "Error loading tournaments.";
        console.error(error);
        return;
    }

    tournamentsTableBody.replaceChildren();

    for (const tournament of data) {
        const tableRow = document.createElement('tr');

        const seasonCell = document.createElement('td');
        seasonCell.textContent = tournament.seasons.name;
        tableRow.append(seasonCell);

        const dateCell = document.createElement('td');
        dateCell.textContent = tournament.date;
        tableRow.append(dateCell);

        const cohortCell = document.createElement('td');
        cohortCell.textContent = tournament.cohorts.name;
        tableRow.append(cohortCell);

        const locationCell = document.createElement('td');
        locationCell.textContent = tournament.locations.name;
        tableRow.append(locationCell);

        const startTimeCell = document.createElement('td');
        startTimeCell.textContent = tournament.start_time.slice(0, 5);
        tableRow.append(startTimeCell);

        const endTimeCell = document.createElement('td');
        endTimeCell.textContent = tournament.end_time.slice(0, 5);
        tableRow.append(endTimeCell);

        const viewCell = document.createElement('td');
        const viewLink = document.createElement('a');
        viewLink.href = 'tournament.html?id=' + tournament.public_id;
        viewLink.textContent = 'View';
        viewLink.target = '_blank';
        viewCell.append(viewLink);
        tableRow.append(viewCell);

        const deleteCell = document.createElement('td');
        const deleteButton = document.createElement('button');
        deleteButton.textContent = "Delete";
        deleteCell.append(deleteButton);
        tableRow.append(deleteCell);

        deleteButton.addEventListener('click', async () => {
            if (!confirm('Delete ' + tournament.id + '?')) return;
            const { error } = await supabase.from('tournaments').delete().eq('id', tournament.id);
            if (error) {
                addTournamentMessage.textContent = friendlyError(error);
                console.error(error);
            } else {
                await loadTournaments();
                addTournamentMessage.textContent = "Tournament deleted.";
            }
        });

        tournamentsTableBody.append(tableRow);


    }
}

async function loadRegistrations(tournamentId) {
    const { data, error } = await supabase.from('registrations').select('id, teams(name)').eq('tournament_id', tournamentId);
    console.log('registrations:', data);
    data.sort((a, b) => a.teams.name.localeCompare(b.teams.name));
    registrationsTableBody.replaceChildren();

    for (const reg of data) {
        const tableRow = document.createElement('tr');

        const teamCell = document.createElement('td');
        teamCell.textContent = reg.teams.name;
        tableRow.append(teamCell);

        const removeCell = document.createElement('td');
        const removeButton = document.createElement('button');
        removeButton.textContent = "Remove";

        removeButton.addEventListener('click', async () => {
            if (!confirm('Remove ' + reg.teams.name + ' from this tournament?')) return;
           
            const { error } = await supabase
                .from('registrations')
                .delete()
                .eq('id', reg.id);

            if (error) {
                registrationMessage.textContent = friendlyError(error);
                console.error(error);
                return;
            }

            await loadTournamentData();

        });

        removeCell.append(removeButton);
        tableRow.append(removeCell);

        registrationsTableBody.append(tableRow);

    }

}

async function loadRegistrationOptions(tournamentId) {
    const { data: tournament, error: tournamentError } = await supabase
        .from('tournaments')
        .select('cohort_id, season_id')
        .eq('id', tournamentId)
        .single();

    if (tournamentError) {
        registrationMessage.textContent = friendlyError(tournamentError);
        console.error(tournamentError);
        return;
    }

    const { data: teams, error: teamsError } = await supabase
        .from('teams')
        .select('id, name')
        .eq('cohort_id', tournament.cohort_id)
        .eq('season_id', tournament.season_id)
        .order('name');

    if (teamsError) {
        registrationMessage.textContent = friendlyError(teamsError);
        console.error(teamsError);
        return;
    }

    const { data: registered, error: registeredError } = await supabase
        .from('registrations')
        .select('team_id')
        .eq('tournament_id', tournamentId)

    if (registeredError) {
        registrationMessage.textContent = friendlyError(registeredError);
        console.error(registeredError);
        return;
    }

    const registeredIds = registered.map(r => r.team_id);
    const available = teams.filter(t => !registeredIds.includes(t.id));

    addRegistrationTeam.replaceChildren();

    for (const team of available) {
        const option = document.createElement('option');
        option.value = team.id;
        option.textContent = team.name;
        addRegistrationTeam.append(option);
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

async function loadTournamentOptions() {
    const { data, error } = await supabase
        .from('tournaments')
        .select('id, public_id, date, cohorts(name), locations(name)')
        .order('date');

    if (error) {
        console.error(error);
        return;
    }

    selectTournament.replaceChildren();
    for (const tournament of data) {
        const option = document.createElement('option');
        option.value = tournament.id;
        option.textContent = tournament.date + ' – ' + tournament.cohorts.name + ' @ ' + tournament.locations.name;
        option.dataset.publicId = tournament.public_id;
        selectTournament.append(option);
    }
}

function updatePublicLink() {
    const option = selectTournament.selectedOptions[0];
    if (!option) {
        publicLink.hidden = true;
        return;
    }
    publicLink.hidden = false;
    publicLink.href = 'tournament.html?id=' + option.dataset.publicId;
}

async function loadTeamOptions(tournamentId) {
    console.log('loadTeamOptions started', tournamentId);
    const { data, error } = await supabase
        .from('registrations')
        .select('team_id, teams(name)')
        .eq('tournament_id', tournamentId);

    if (error) {
        console.error(error);
        console.log('teams for tournament', tournamentId, data);
        return;
    }

    addMatchHome.replaceChildren();
    addMatchAway.replaceChildren();

    const noneOptionHome = document.createElement('option');
    noneOptionHome.value = '';
    noneOptionHome.textContent = 'TBD';
    addMatchHome.append(noneOptionHome);

    const noneOptionAway = document.createElement('option');
    noneOptionAway.value = '';
    noneOptionAway.textContent = 'TBD';
    addMatchAway.append(noneOptionAway);

    for (const reg of data) {
        const homeOption = document.createElement('option');
        homeOption.value = reg.team_id;
        homeOption.textContent = reg.teams.name;
        addMatchHome.append(homeOption);

        const awayOption = document.createElement('option');
        awayOption.value = reg.team_id;
        awayOption.textContent = reg.teams.name;
        addMatchAway.append(awayOption);
    }



}

async function loadPoolOptions(tournamentId) {
    const { data, error } = await supabase
        .from('pools')
        .select('id, name')
        .eq('tournament_id', tournamentId)
        .order('name');
    if (error) { console.error(error); return; }

    addMatchPool.replaceChildren();

    const noneOption = document.createElement('option');
    noneOption.value = '';
    noneOption.textContent = '(none)';
    addMatchPool.append(noneOption);

    for (const pool of data) {
        const option = document.createElement('option');
        option.value = pool.id;
        option.textContent = 'Pool ' + pool.name;
        addMatchPool.append(option);
    }
}

async function loadMatches(tournamentId) {
    const { data, error } = await supabase
        .from('matches')
        .select('*, home:teams!home_team_id(name), away:teams!away_team_id(name), sets(set_number, points_home, points_away)')
        .eq('tournament_id', tournamentId)
        .order('start_time')
        .order('court');

    if (error) {
        matchesTableBody.textContent = "Error loading matches.";
        console.error(error);
        return;
    }

    matchesTableBody.replaceChildren();

    for (const match of data) {
        const tableRow = document.createElement('tr');

        const timeCell = document.createElement('td');
        timeCell.textContent = formatTime(match.start_time);
        tableRow.append(timeCell);

        const courtCell = document.createElement('td');
        courtCell.textContent = match.court ?? '';
        tableRow.append(courtCell);

        const homeCell = document.createElement('td');
        homeCell.textContent = match.home?.name ?? 'TBD';
        tableRow.append(homeCell);

        const awayCell = document.createElement('td');
        awayCell.textContent = match.away?.name ?? 'TBD';
        tableRow.append(awayCell);

        const stageCell = document.createElement('td');
        stageCell.textContent = match.stage;
        tableRow.append(stageCell);

        const noteCell = document.createElement('td');
        noteCell.textContent = match.label ?? '';
        tableRow.append(noteCell);

        const sets = match.sets.sort((a, b) => a.set_number - b.set_number);
        const scoreText = sets.map(s => s.points_home + '-' + s.points_away).join(', ');

        const scoreCell = document.createElement('td');
        scoreCell.textContent = scoreText;
        tableRow.append(scoreCell);

        const actionCell = document.createElement('td');
        const scoreButton = document.createElement('button');
        scoreButton.textContent = 'Score';
        actionCell.append(scoreButton);
        tableRow.append(actionCell);

        scoreButton.addEventListener('click', () => {
            currentMatch = match;
            scoreForm.reset();
            scoreMessage.textContent = "";
            scoreHomeName.textContent = match.home?.name ?? 'Home';
            scoreAwayName.textContent = match.away?.name ?? 'Away';

            for (const set of match.sets) {
                scoreForm.elements['h' + set.set_number].value = set.points_home;
                scoreForm.elements['a' + set.set_number].value = set.points_away;
            }
            scoreDialog.showModal();
        });

        matchesTableBody.append(tableRow);
    }
}

function showTab(sectionId) {
    for (const section of tabSections) {
        section.hidden = section.id !== sectionId;
    }
    for (const button of tabButtons) {
        button.classList.toggle('active', button.dataset.tab === sectionId);
    }
}

async function loadTournamentData() {
    const tournamentId = Number(selectTournament.value);
    await loadTeamOptions(tournamentId);
    await loadPoolOptions(tournamentId);
    await loadMatches(tournamentId);
    await loadRegistrations(tournamentId);
    await loadRegistrationOptions(tournamentId);
    updatePublicLink();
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
    await loadTournaments();
    await loadTournamentOptions();
    // await loadRegistrationOptions(Number(selectTournament.value));
    // await loadRegistrations(Number(selectTournament.value));
    // updatePublicLink();
    // await loadTeamOptions(Number(selectTournament.value));
    // await loadPoolOptions(Number(selectTournament.value));
    // await loadMatches(Number(selectTournament.value));
    loadTournamentData();
    showTab('tabMatches');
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

addTournamentForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const tournamentSeason = Number(addTournamentSeason.value);
    const tournamentDate = addTournamentDate.value;
    const tournamentCohort = Number(addTournamentCohort.value);
    const tournamentLocation = Number(addTournamentLocation.value);
    const tournamentStartTime = addTournamentStartTime.value;
    const tournamentEndTime = addTournamentEndTime.value;

    if (tournamentEndTime <= tournamentStartTime) {
        addTournamentMessage.textContent = "End time must be later than start time.";
        return;
    }

    const { error } = await supabase.from('tournaments').insert({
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
        addTournamentMessage.textContent = "Tournament added.";
        addTournamentForm.reset();
        await loadTournaments();
    }

});

selectTournament.addEventListener('change', async () => {
    loadTournamentData();
    updatePublicLink();
});

addMatchForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const tournamentId = Number(selectTournament.value);
    const startTime = addMatchTime.value;
    const court = Number(addMatchCourt.value);
    const homeId = addMatchHome.value ? Number(addMatchHome.value) : null;
    const awayId = addMatchAway.value ? Number(addMatchAway.value) : null;
    const stage = addMatchStage.value;
    const poolId = addMatchPool.value ? Number(addMatchPool.value) : null;
    const note = addMatchNote.value.trim() || null;

    if (homeId && awayId && homeId === awayId) {
        addMatchMessage.textConten = "A team can't play itself.";
        return;
    }

    const { error } = await supabase.from('matches').insert({
        tournament_id: tournamentId,
        start_time: startTime,
        court: court,
        home_team_id: homeId,
        away_team_id: awayId,
        stage: stage,
        pool_id: poolId,
        label: note,
    });

    if (error) {
        addMatchMessage.textContent = friendlyError(error);
        console.error(error);
    } else {
        addMatchMessage.textContent = "Match added.";
        await loadMatches(tournamentId);
    }

});

for (const button of tabButtons) {
    button.addEventListener('click', () => showTab(button.dataset.tab));
}

scoreCancel.addEventListener('click', () => {
    scoreDialog.close();
});

scoreForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const sets = [];

    for (let n = 1; n <= 3; n++) {
        const h = scoreForm.elements['h' + n].value;
        const a = scoreForm.elements['a' + n].value;
        if (h === '' && a === '') {
            continue;
        } else if (h === '' || a === '') {
            scoreMessage.textContent = 'Set ' + n + ' needs both scores.';
            return;
        } else {
            sets.push({
                match_id: currentMatch.id,
                set_number: n,
                points_home: Number(h),
                points_away: Number(a)
            })
        }
    }

    const { error: deleteError } = await supabase.from('sets').delete().eq('match_id', currentMatch.id);
    if (deleteError) {
        scoreMessage.textContent = friendlyError(deleteError);
        console.error(deleteError);
        return;
    }

    if (sets.length > 0) {
        const { error: insertError } = await supabase.from('sets').insert(sets);
        if (insertError) {
            scoreMessage.textContent = friendlyError(insertError);
            console.error(insertError);
            return;
        }
    }

    scoreDialog.close();
    await loadMatches(Number(selectTournament.value));
    // delete, insert, close, reload
});

addRegistrationForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    registrationMessage.textContent = '';

    const tournamentId = Number(selectTournament.value);
    const teamValue = addRegistrationTeam.value;

    if (teamValue === '') {
        registrationMessage.textContent = 'Choose a team to add to the tournament.';
        return;
    }

    const { error } = await supabase
        .from('registrations')
        .insert({ tournament_id: tournamentId, team_id: Number(teamValue) });

    if (error) {
        registrationMessage.textContent = friendlyError(error);
        console.error(error);
        return;
    }

    loadTournamentData();

});

