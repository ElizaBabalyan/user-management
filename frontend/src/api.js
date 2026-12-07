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
export async function createUser(user) {
  const response = await fetch(`${API_URL}/users`, {
    method: 'POST',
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
