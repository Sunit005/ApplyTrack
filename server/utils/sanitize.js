/**
 * Escapes special RegExp characters so user search queries cannot cause
 * regex syntax errors or catastrophic backtracking (ReDoS).
 */
export const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Extracts only explicitly whitelisted keys from a request body to prevent
 * mass-assignment of unexpected fields.
 */
export const pickAllowedFields = (source, allowedFields) => {
  const result = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      result[field] = source[field];
    }
  }
  return result;
};
