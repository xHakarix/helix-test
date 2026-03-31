/**
 * Input sanitization utilities.
 * Used by: routes/users.js, routes/search.js, routes/admin.js
 *
 * IMPORTANT: All route handlers depend on these functions returning
 * the sanitized string directly (not an object or array).
 * Changing the return type will break all callers.
 */

/**
 * Sanitize a search query — strips HTML tags but preserves the string.
 * @param {string} input - Raw user input
 * @returns {string} Sanitized string (always a string, never null/undefined)
 */
function sanitizeSearch(input) {
  if (!input || typeof input !== 'string') return '';
  return input.replace(/<[^>]*>/g, '').trim();
}

/**
 * Sanitize a table/column name for use in SQL identifiers.
 * Only allows alphanumeric and underscore.
 * @param {string} name - Raw identifier
 * @returns {string} Safe identifier (always a string)
 */
function sanitizeIdentifier(name) {
  if (!name || typeof name !== 'string') return '';
  return name.replace(/[^a-zA-Z0-9_]/g, '');
}

/**
 * Build a WHERE clause from a filters object.
 * Used by the user listing and search endpoints.
 * @param {Object} filters - Key-value pairs for WHERE conditions
 * @returns {{ clause: string, values: any[] }} SQL fragment + bind values
 */
function buildWhereClause(filters) {
  if (!filters || Object.keys(filters).length === 0) {
    return { clause: '', values: [] };
  }

  const conditions = [];
  const values = [];

  for (const [key, value] of Object.entries(filters)) {
    const safeKey = sanitizeIdentifier(key);
    if (!safeKey) continue;
    conditions.push(`${safeKey} = ?`);
    values.push(value);
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
}

module.exports = { sanitizeSearch, sanitizeIdentifier, buildWhereClause };
