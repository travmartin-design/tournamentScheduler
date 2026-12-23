export function assignPlayoffBrackets(rows, playoffRules) {
    const taken = new Set();
    const brackets = [];

    for (const bracketRule of playoffRules.bracketRules) {
        const teams = [];

        for (const step of bracketRule.steps) {
            let candidates = rows.filter((r) => r.poolPosition === step.position && !taken.has(r.id));
            if (step.count !== undefined) candidates = candidates.slice(0, step.count);

            for (const r of candidates) {
                teams.push(r);
                taken.add(r.id);
            }
        }

        brackets.push({
            name: bracketRule.name,
            teams,
            matchupRules: bracketRule.matchups ?? {},
        });
    }

    const leftovers = rows.filter((r) => !taken.has(r.id));
    return { brackets, leftovers };
}

export function buildMatchups(teams, matchupRules = {}) {
    const teamCount = teams.length;

    if (matchupRules.avoidSamePool && teamCount === 4 && teams[0].pool === teams[3].pool) {
        return [
            [teams[0], teams[2]],
            [teams[1], teams[3]],
        ];
    }

    const matchups = [];

    for (let i = 0; i < Math.floor(teamCount / 2); i++) {
        matchups.push([teams[i], teams[teamCount - 1 - i]]);
    }

    return matchups;
}

export function renderPlayoffs(brackets, leftovers, container) {
    container.replaceChildren();
    let placed = 0;

    for (const bracket of brackets) {
        const heading = document.createElement('h3');
        heading.textContent = bracket.name;

        const seedList = document.createElement('ol');
        for (const team of bracket.teams) {
            const li = document.createElement('li');
            li.textContent = team.name + ' (Pool ' + team.pool + ')';
            seedList.append(li);
        }

        const matchupList = document.createElement('ul');
        for (const [high, low] of buildMatchups(bracket.teams, bracket.matchupRules)) {
            const highSeed = bracket.teams.indexOf(high) + 1;
            const lowSeed = bracket.teams.indexOf(low) + 1;
            const li = document.createElement('li');
            li.textContent = highSeed + ' ' + high.name + '  vs  ' + lowSeed + ' ' + low.name;
            matchupList.append(li);
        }

        container.append(heading, seedList, matchupList);
        placed += bracket.teams.length;
    }

    if (leftovers.length > 0) {
        const heading = document.createElement('h3');
        heading.textContent = 'Remaining places';
        const list = document.createElement('ol');
        list.start = placed + 1;
        for (const team of leftovers) {
            const li = document.createElement('li');
            li.textContent = team.name + ' (Pool ' + team.pool + ')';
            list.append(li);
        }
        container.append(heading, list);
    }
}
