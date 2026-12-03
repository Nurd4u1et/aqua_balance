const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  return emailPattern.test(email.trim());
}

export function validatePassword(password) {
  return {
    minLength: password.length >= 8,
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function validateSignup({ name, email, password, confirmation }) {
  const rules = validatePassword(password);
  return {
    name: name.trim().length >= 2 && name.trim().length <= 40,
    email: validateEmail(email),
    password: Object.values(rules).every(Boolean),
    confirmation: password === confirmation && confirmation.length > 0,
  };
}

export function validateTank(values) {
  const volume = Number(values.volumeLiters);
  const temperature = Number(values.temperature);
  const ph = Number(values.ph);
  const filterLevel = Number(values.filterLevel);
  return {
    name: values.name.trim().length >= 2 && values.name.trim().length <= 40,
    waterType: ['freshwater', 'saltwater', 'brackish'].includes(values.waterType),
    volumeLiters: Number.isFinite(volume) && volume >= 5 && volume <= 5000,
    temperature: Number.isFinite(temperature) && temperature >= 4 && temperature <= 35,
    ph: Number.isFinite(ph) && ph >= 4 && ph <= 10,
    filterLevel: Number.isInteger(filterLevel) && filterLevel >= 1 && filterLevel <= 5,
  };
}

export function validateStockEntry(speciesId, quantity, stock) {
  const numericQuantity = Number(quantity);
  return {
    speciesId: speciesId !== undefined && speciesId !== null && String(speciesId).length > 0,
    quantity: Number.isInteger(numericQuantity) && numericQuantity > 0,
    unique: !stock.some((entry) => String(entry.speciesId) === String(speciesId)),
  };
}
