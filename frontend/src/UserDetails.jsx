import { useEffect, useState } from 'react';
import { getUser } from './api.js';

// Load one user and show the details.
export default function UserDetails({ userId, onBack }) {
  const [user, setUser] = useState(null); // null means "not loaded yet"
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const loadedUser = await getUser(userId);
        if (!cancelled) {
          setUser(loadedUser);
          setError('');
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          const cannotReachApi = err instanceof TypeError;
          setError(cannotReachApi ? 'Could not load the user. Is the backend running?' : err.message);
        }
      }
    }

    loadUser();

    // If we leave this page, ignore the answer.
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <section>
      <h2>User details</h2>

      {error && <p role="alert">{error}</p>}
      {!error && user === null && <p>Loading...</p>}
      {!error && user !== null && (
        <dl>
          <dt>First name</dt>
          <dd>{user.firstName}</dd>
          <dt>Last name</dt>
          <dd>{user.lastName}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Role</dt>
          <dd>{user.role}</dd>
          <dt>Status</dt>
          <dd>{user.status}</dd>
          <dt>Created</dt>
          <dd>{new Date(user.createdAt).toLocaleString()}</dd>
        </dl>
      )}

      <button type="button" onClick={onBack}>Back to list</button>
    </section>
  );
}
