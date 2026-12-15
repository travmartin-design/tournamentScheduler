import { formatDate, formatTime } from "./format.js";

function buildTeamLine(name, scores, isWinner) {
    const line = document.createElement('div');
    line.className = 'matchTeam';
    if (isWinner) line.classList.add('winner');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'teamName';
    nameSpan.textContent = name;
    line.append(nameSpan);

    const scoresSpan = document.createElement('span');
    scoresSpan.className = 'setScores';

    for (const score of scores) {
        const scoreSpan = document.createElement('span');
        scoreSpan.textContent = score;
        scoresSpan.append(scoreSpan);
    }

    line.append(scoresSpan);

    return line;
}

export function buildMatchCard(match) {
    const card = document.createElement('div');
    card.className = 'matchCard';
    if (match.stage === 'playoff') card.classList.add('playoff');
    const sets = [...match.sets].sort((a, b) => a.set_number - b.set_number);

    const meta = document.createElement('div');
    meta.className = 'matchMeta';

    const metaParts = [
        formatDate(match.match_date),
        formatTime(match.start_time),
        match.court ? 'Court ' + match.court : '',
        match.pools?.name ? 'Pool ' + match.pools.name : '',
        match.stage === 'playoff' ? 'Playoff': ''
    ];

    meta.textContent = metaParts.filter(part => part !== '').join(' · ');
    card.append(meta);

    const homeScores = sets.map(s => s.points_home);
    const awayScores = sets.map(s => s.points_away);

    const homeSetsWon = sets.filter(s => s.points_home > s.points_away).length;
    const awaySetsWon = sets.filter(s => s.points_away > s.points_home).length;

    card.append(
        buildTeamLine(match.home?.name ?? 'TBD', homeScores, homeSetsWon > awaySetsWon),
        buildTeamLine(match.away?.name ?? 'TBD', awayScores, awaySetsWon > homeSetsWon)
    );

    if (match.label) {
        const note = document.createElement('div');
        note.className = 'matchNote';
        note.textContent = match.label;
        card.append(note);
    }

    return card;
}