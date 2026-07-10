function normalize(value) {
  return String(value || "").trim();
}

module.exports = {
  text: ({ value }) => typeof value === "string" && value.trim().length > 0,
  legalArea: ({ value, persona }) =>
    Object.prototype.hasOwnProperty.call(persona.legalAreas, normalize(value)),
  urgency: ({ value, persona }) =>
    Object.prototype.hasOwnProperty.call(persona.urgencyLevels, normalize(value)),
  summary: ({ value }) => typeof value === "string" && value.trim().length >= 10,
};
