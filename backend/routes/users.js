import express from 'express';
import pool from '../db.js';
import validateUser from '../validateUser.js';

const router = express.Router();

// The columns we send back, with JavaScript-style names.
const USER_COLUMNS = `
  id,
  first_name AS "firstName",
  last_name AS "lastName",
  email,
  role,
  status,
  created_at AS "createdAt"
`;

// PostgreSQL's error code for "this value must be unique".
const UNIQUE_ERROR = '23505';

// The biggest number an INTEGER column can hold in PostgreSQL.
const MAX_ID = 2147483647;

// Turn the id from the address into a number, or null if it can't be a real id.
function parseId(text) {
  const id = Number(text);
  if (Number.isInteger(id) && id >= 1 && id <= MAX_ID) {
    return id;
  }
  return null;
}

// List users. Inactive users are hidden, unless the address has ?includeInactive=true.
router.get('/', async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';

  const result = await pool.query(
    `SELECT ${USER_COLUMNS}
     FROM users
     WHERE $1 OR status <> 'inactive'
     ORDER BY last_name, first_name, id`,
    [includeInactive]
  );
  res.json(result.rows);
});

// View one user. This also works for inactive users.
router.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const result = await pool.query(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'User not found.' });
  }

  res.json(result.rows[0]);
});

// Create a user.
router.post('/', async (req, res) => {
  // Every new user starts as 'pending'. If another status was sent, it is ignored.
  const { user, errors } = validateUser({ ...req.body, status: 'pending' }, ['pending']);

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (first_name, last_name, email, role, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${USER_COLUMNS}`,
      [user.firstName, user.lastName, user.email, user.role, user.status]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === UNIQUE_ERROR) {
      return res.status(409).json({ errors: { email: 'This email is already used.' } });
    }
    throw error;
  }
});

// Edit a user. Changing the status to 'active' also brings back an inactive user.
router.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const { user, errors } = validateUser(req.body, ['active', 'pending', 'inactive']);
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  try {
    const result = await pool.query(
      `UPDATE users
       SET first_name = $1, last_name = $2, email = $3, role = $4, status = $5
       WHERE id = $6
       RETURNING ${USER_COLUMNS}`,
      [user.firstName, user.lastName, user.email, user.role, user.status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    if (error.code === UNIQUE_ERROR) {
      return res.status(409).json({ errors: { email: 'This email is already used.' } });
    }
    throw error;
  }
});

// Soft delete: make the user inactive, but keep the row in the database.
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const result = await pool.query(
    `UPDATE users
     SET status = 'inactive'
     WHERE id = $1
     RETURNING ${USER_COLUMNS}`,
    [id]
  );
  if (result.rows.length === 0) {
    return res.status(404).json({ error: 'User not found.' });
  }
  res.json(result.rows[0]);
});

export default router;
