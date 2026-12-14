function isKaichuChance(results) {
    return results.length === 3 && results.every(hit => hit === true);
}

function getKinchoMultiplier(isCompetition, round, results) {
    if (isCompetition) {
        return Math.min(
            1.0 + (round - 1) * 0.3,
            2.2
        );
    }

    if (isKaichuChance(results)) {
        return 2.0;
    }

    return 1.0;
}