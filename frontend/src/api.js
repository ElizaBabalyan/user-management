const API_URL = 'http://localhost:3000/api';

// Get the list of users from the API.
export async function getUsers(includeInactive) {
  const response = await fetch(`${API_URL}/users?includeInactive=${includeInactive}`);
  if (!response.ok) {
    throw new Error(`The API answered with code ${response.status}.`);
  }
  return response.json();
}

// Send a new user to the API.
export function createUser(user) {
  return sendUser('POST', `${API_URL}/users`, user);
}

// Send an edited user to the API.
export function updateUser(id, user) {
  return sendUser('PUT', `${API_URL}/users/${id}`, user);
}

// Ask the API to delete a user. The API makes the user inactive.
export async function deleteUser(id) {
  const response = await fetch(`${API_URL}/users/${id}`, { method: 'DELETE' });
  if (!response.ok) {
    throw new Error(`The API answered with code ${response.status}.`);
  }
}

// Used by createUser and updateUser.
async function sendUser(method, url, user) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error ?? 'Please correct the fields below.');
    error.fieldErrors = data.errors ?? {};
    throw error;
  }
  return data;
}

// Get one user from the API.
export async function getUser(id) {
  const response = await fetch(`${API_URL}/users/${id}`);
  if (response.status === 404) {
    throw new Error('User not found.');
  }
  if (!response.ok) {
    throw new Error(`The API answered with code ${response.status}.`);
  }
  return response.json();
}
