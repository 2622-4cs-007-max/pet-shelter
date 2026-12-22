const allowedSpecies = ["Cat", "Dog", "Rabbit", "Bird"];
const allowedStatuses = ["Available", "Adopted"];

function isValidDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    return false;
  }

  const today = new Date().toISOString().slice(0, 10);
  return value <= today;
}

export function validatePet(data, isPatch = false) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { error: "Request body must be an object" };
  }

  const allowedFields = ["name", "species", "age", "arrivalDate", "status", "notes"];
  const suppliedFields = Object.keys(data);
  const fields = suppliedFields.filter((field) => allowedFields.includes(field));

  if (isPatch && fields.length === 0) {
    return { error: "Nothing to update" };
  }

  if (!isPatch || Object.hasOwn(data, "name")) {
    if (typeof data.name !== "string" || data.name.trim() === "") {
      return { error: "Name is required and cannot be empty" };
    }
  }

  if (!isPatch || Object.hasOwn(data, "species")) {
    if (!allowedSpecies.includes(data.species)) {
      return { error: "Species must be Cat, Dog, Rabbit or Bird" };
    }
  }

  if (Object.hasOwn(data, "age")) {
    if (!Number.isInteger(data.age) || data.age < 0 || data.age > 30) {
      return { error: "Age must be a whole number from 0 to 30" };
    }
  }

  if (Object.hasOwn(data, "arrivalDate")) {
    if (!isValidDate(data.arrivalDate)) {
      return { error: "Arrival date must be a valid YYYY-MM-DD date and cannot be in the future" };
    }
  }

  if (Object.hasOwn(data, "status")) {
    if (!allowedStatuses.includes(data.status)) {
      return { error: "Status must be Available or Adopted" };
    }
  }

  if (Object.hasOwn(data, "notes") && typeof data.notes !== "string") {
    return { error: "Notes must be text" };
  }

  return { fields };
}

export function toDatabaseFields(data) {
  const result = {};

  if (Object.hasOwn(data, "name")) result.name = data.name.trim();
  if (Object.hasOwn(data, "species")) result.species = data.species;
  if (Object.hasOwn(data, "age")) result.age = data.age;
  if (Object.hasOwn(data, "arrivalDate")) result.arrival_date = data.arrivalDate;
  if (Object.hasOwn(data, "status")) result.status = data.status;
  if (Object.hasOwn(data, "notes")) result.notes = data.notes;

  return result;
}

export function toApiPet(pet) {
  if (!pet) return pet;

  const { arrival_date, ...rest } = pet;
  return { ...rest, arrivalDate: arrival_date };
}