export function assignPlayoffBrackets(rows, playoffRules) {
    const taken = new Set();
    const brackets = [];

    for (const bracketRule of playoffRules.bracketRules) {
        const teams = [];

        for (const step of bracketRule.steps) {
            let candidates = rows.filter(r => r.poolPosition === step.position && !taken.has(r.id));
            if (step.count !== undefined) candidates = candidates.slice(0, step.count);

            for (const r of candidates) {
                teams.push(r);
                taken.add(r.id);
            }
        }

        brackets.push({ name: bracketRule.name, teams, matchupRules: bracketRule.matchups ?? {} });
    }

    const leftovers = rows.filter(r => !taken.has(r.id));
    return { brackets, leftovers };
}

export function buildMatchups(teams, matchupRules = {}) {
    const teamCount = teams.length;

    if (matchupRules.avoidSamePool && teamCount === 4 && teams[0].pool === teams[3].pool){
        return [[teams[0],teams[2]], [teams[1], teams[3]]];
    }

    const matchups = [];

    for (let i = 0; i < Math.floor(teamCount/2); i++) {
        matchups.push([teams[i], teams[teamCount - 1 - i]]);
    }

    return matchups;
}

