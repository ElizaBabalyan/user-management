const API_URL = 'http://localhost:3000/api';

// Get the list of users from the API.
export async function getUsers(includeInactive) {
  const response = await fetch(`${API_URL}/users?includeInactive=${includeInactive}`);
  if (!response.ok) {
    throw new Error(`The API answered with code ${response.status}.`);
  }
  return response.json();
}
