/** @typedef {'freshwater'|'saltwater'|'brackish'} WaterType */
/** @typedef {{speciesId:string|number, name:string, quantity:number}} TankStock */
/** @typedef {{name:string, waterType:WaterType, volumeLiters:number, temperature:number, ph:number, filterLevel:number, stock:TankStock[], tankRevision:number, createdAt:unknown, updatedAt:unknown, lastSimulation:object|null}} Tank */
