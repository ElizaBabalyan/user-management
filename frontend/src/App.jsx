import { useEffect, useState } from 'react';
import { getUsers } from './api.js';
import UserList from './UserList.jsx';

export default function App() {
  const [users, setUsers] = useState(null); // null means "not loaded yet"
  const [showInactive, setShowInactive] = useState(false);
  const [error, setError] = useState('');

  // Load the users when the page opens, and when the checkbox changes.
  useEffect(() => {
    let cancelled = false;

    async function loadUsers() {
      try {
        const loadedUsers = await getUsers(showInactive);
        if (!cancelled) {
          setUsers(loadedUsers);
          setError('');
        }
      } catch (err) {
        console.error(err);
        if (!cancelled) {
          setUsers(null);
          setError('Could not load the users. Is the backend running?');
        }
      }
    }

    loadUsers();

    // If the checkbox changes again, ignore the old answer.
    return () => {
      cancelled = true;
    };
  }, [showInactive]);

  return (
    <main>
      <h1>User management</h1>

      <label>
        <input
          type="checkbox"
          checked={showInactive}
          onChange={(event) => setShowInactive(event.target.checked)}
        />
        Show inactive
      </label>

      {error && <p role="alert">{error}</p>}
      {!error && users === null && <p>Loading...</p>}
      {users !== null && <UserList users={users} />}
    </main>
  );
}
