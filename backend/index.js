import cors from 'cors';
import express from 'express';
import pool from './db.js';
import usersRouter from './routes/users.js';

const app = express();
const port = process.env.PORT || 3000;

// In browsers, let only our React page read the API's answers.
app.use(cors({ origin: 'http://localhost:5173' }));

// Read JSON data that visitors send to us.
app.use(express.json());

// A test page that tells us if the server and the database are working.
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ server: 'ok', database: 'ok' });
  } catch (error) {
    console.error('Database check failed:', error);
    res.status(503).json({ server: 'ok', database: 'error' });
  }
});

// Every address that starts with /api/users is handled in routes/users.js.
app.use('/api/users', usersRouter);

// All errors that were not handled above end up here.
// Express needs all 4 parameters to know this is an error handler.
app.use((error, req, res, next) => {
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'The request could not be read.' });
  }
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

// 127.0.0.1 means: accept connections only from this computer.
app.listen(port, '127.0.0.1', (error) => {
  if (error) {
    console.error('The server could not start:', error.message);
    process.exit(1);
  }
  console.log(`Server is running at http://localhost:${port}`);
});
