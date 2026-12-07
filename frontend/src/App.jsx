import { useEffect, useState } from 'react';
import { createUser, deleteUser, getUsers, updateUser } from './api.js';
import UserDetails from './UserDetails.jsx';
import UserForm from './UserForm.jsx';
import UserList from './UserList.jsx';
import './App.css';

export default function App() {
  const [users, setUsers] = useState(null); // null means "not loaded yet"
  const [showInactive, setShowInactive] = useState(false);
  const [error, setError] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null); // null means "show the list"
  const [isCreating, setIsCreating] = useState(false); // true means "show the new user form"
  const [editingUser, setEditingUser] = useState(null); // null means "not editing"
  const [reloadCount,setReloadCount] = useState(0); // add 1 to load the list again

  // Load the users when the page opens, when the checkbox changes,
  // and after a user is saved.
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

    // If we need to load the list again, ignore the old answer.
    return () => {
      cancelled = true;
    };
  }, [showInactive, reloadCount]);

  // Save a new user, then close the form and load the list again.
  async function handleCreate(user) {
    await createUser(user);
    setIsCreating(false);
    setReloadCount((count) => count + 1);
  }

  // Save the changes to a user, then close the form and load the list again.
  async function handleEdit(user) {
    await updateUser(editingUser.id, user);
    setEditingUser(null);
    setReloadCount((count) => count + 1);
  }

  // Ask first, then delete the user (make inactive) and load the list again.
  async function handleDelete(user) {
    if (!window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}?`)) {
      return;
    }
    try {
      await deleteUser(user.id);
      setReloadCount((count) => count + 1);
    } catch (err) {
      console.error(err);
      setError('Could not delete the user. Please try again.');
    }
  }

  // Make an inactive user active again and load the list again.
  async function handleActivate(user) {
    try {
      await updateUser(user.id, { ...user, status: 'active' });
      setReloadCount((count) => count + 1);
    } catch (err) {
      console.error(err);
      setError('Could not activate the user. Please try again.');
    }
  }

  if (editingUser !== null) {
    return (
      <main>
        <h1>User management</h1>
        <UserForm user={editingUser} onSave={handleEdit} onCancel={() => setEditingUser(null)} />
      </main>
    );
  }

  if (isCreating) {
    return (
      <main>
        <h1>User management</h1>
        <UserForm onSave={handleCreate} onCancel={() => setIsCreating(false)} />
      </main>
    );
  }

  if (selectedUserId !== null) {
    return (
      <main>
        <h1>User management</h1>
        <UserDetails userId={selectedUserId} onBack={() => setSelectedUserId(null)} />
      </main>
    );
  }

  return (
    <main>
      <h1>User management</h1>

      <button type="button" onClick={() => setIsCreating(true)}>New user</button>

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
      {users !== null && (
        <UserList
          users={users}
          onView={setSelectedUserId}
          onEdit={setEditingUser}
          onDelete={handleDelete}
          onActivate={handleActivate}
        />
      )}
    </main>
  );
}
