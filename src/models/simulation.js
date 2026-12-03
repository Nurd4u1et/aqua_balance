/** @typedef {{severity:string, code:string, message:string, speciesIds:(number|string)[]}} SimulationIssue */
/** @typedef {{week:number, ammoniaPpm:number, nitritePpm:number, oxygenPct:number, health:number}} SimulationWeek */
/** @typedef {{speciesId:number|string, name:string, category:string, quantity:number, tempScore:number, phScore:number, careScore:number, verdict:string}} SpeciesVerdict */
/** @typedef {{score:number, grade:string, breakdown:Object, stocking:Object, issues:SimulationIssue[], recommendations:string[], perSpecies:SpeciesVerdict[], timeline:SimulationWeek[]}} SimulationResult */
