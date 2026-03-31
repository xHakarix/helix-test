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
 * Now supports LIKE patterns and ORDER BY.
 *
 * @param {Object} filters - Key-value pairs for WHERE conditions
 * @param {Object} [options] - Additional options
 * @param {string} [options.orderBy] - Column to sort by
 * @param {string} [options.orderDir] - Sort direction (ASC/DESC)
 * @param {Object} [options.like] - Key-value pairs for LIKE conditions
 * @returns {{ clause: string, values: any[] }} SQL fragment + bind values
 */
function buildWhereClause(filters, options = {}) {
  const conditions = [];
  const values = [];

  if (filters && Object.keys(filters).length > 0) {
    for (const [key, value] of Object.entries(filters)) {
      const safeKey = sanitizeIdentifier(key);
      if (!safeKey) continue;
      conditions.push(`${safeKey} = ?`);
      values.push(value);
    }
  }

  // LIKE conditions
  if (options.like) {
    for (const [key, value] of Object.entries(options.like)) {
      const safeKey = sanitizeIdentifier(key);
      if (!safeKey) continue;
      conditions.push(`${safeKey} LIKE ?`);
      values.push(`%${value}%`);
    }
  }

  let clause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  // VULNERABLE: orderBy is NOT sanitized — SQL injection via sort parameter
  if (options.orderBy) {
    clause += ` ORDER BY ${options.orderBy}`;
    if (options.orderDir) {
      clause += ` ${options.orderDir}`;
    }
  }

  return { clause, values };
}

module.exports = { sanitizeSearch, sanitizeIdentifier, buildWhereClause };
