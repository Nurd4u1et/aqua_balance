export function calculateDashboardStats(tanks, pricesById = {}, speciesById = {}) {
  const currentRuns = tanks
    .filter((tank) => tank.lastSimulation && tank.lastSimulation.tankRevision === tank.tankRevision)
    .map((tank) => tank.lastSimulation);
  const totalAnimals = tanks.reduce((sum, tank) => sum + (tank.stock || []).reduce((count, item) => count + Number(item.quantity || 0), 0), 0);
  let estimatedCost = 0;
  let unpricedSpecies = 0;
  const speciesCategories = {};

  for (const tank of tanks) {
    for (const item of tank.stock || []) {
      const id = String(item.speciesId);
      if (Number.isFinite(pricesById[id])) estimatedCost += pricesById[id] * Number(item.quantity);
      else unpricedSpecies += Number(item.quantity);
      const category = speciesById[id]?.category;
      if (category) speciesCategories[category] = (speciesCategories[category] || 0) + Number(item.quantity);
    }
  }

  const bestTank = tanks
    .filter((tank) => tank.lastSimulation && tank.lastSimulation.tankRevision === tank.tankRevision)
    .sort((first, second) => second.lastSimulation.score - first.lastSimulation.score)[0] || null;
  const tanksByWater = tanks.reduce((groups, tank) => {
    groups[tank.waterType] = (groups[tank.waterType] || 0) + 1;
    return groups;
  }, {});
  const tanksByGrade = currentRuns.reduce((groups, run) => {
    groups[run.grade] = (groups[run.grade] || 0) + 1;
    return groups;
  }, {});

  return {
    totalTanks: tanks.length,
    averageHealth: currentRuns.length ? Math.round(currentRuns.reduce((sum, run) => sum + run.score, 0) / currentRuns.length) : null,
    totalAnimals,
    estimatedCost,
    unpricedSpecies,
    bestTank,
    tanksByWater,
    tanksByGrade,
    speciesCategories,
  };
}
