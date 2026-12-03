// Keep verified image URLs in one place. The current API does not include image fields.
const imageBySpeciesId = {};

export function getSpeciesImage(speciesId) {
  return imageBySpeciesId[String(speciesId)] || null;
}
