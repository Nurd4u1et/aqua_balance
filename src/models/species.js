/**
 * @typedef {Object} Species
 * @property {number|string} id
 * @property {string} name
 * @property {string} latinName
 * @property {'fish'|'plant'|'invertebrate'|'amphibian'} category
 * @property {string} water
 * @property {string} origin
 * @property {number} tempMin
 * @property {number} tempMax
 * @property {number} phMin
 * @property {number} phMax
 * @property {number} sizeCm
 * @property {string} temperament
 * @property {string} diet
 * @property {string} difficulty
 * @property {number} minTankLiters
 * @property {number} minGroup
 * @property {number} lifespanYears
 * @property {number} priceUsd
 * @property {number} popularity
 * @property {string} description
 */

/** @typedef {{total:number, page:number, pageSize:number, totalPages:number, hasNext:boolean, hasPrev:boolean, sort:string, order:string}} SpeciesMeta */
/** @typedef {{data:Species[], meta:SpeciesMeta}} SpeciesResponse */

/** @typedef {{value:string, count:number}} FacetOption */
/** @typedef {{total:number, category:FacetOption[], water:FacetOption[], temperament:FacetOption[], diet:FacetOption[], difficulty:FacetOption[], origin:FacetOption[], ranges:Object}} SpeciesFacets */
