// Show the users in a table.
export default function UserList({ users, onView, onEdit, onDelete, onActivate }) {
  if (users.length === 0) {
    return <p>No users found.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>First name</th>
          <th>Last name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Status</th>
          <th>Created</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td>{user.firstName}</td>
            <td>{user.lastName}</td>
            <td>{user.email}</td>
            <td>{user.role}</td>
            <td>{user.status}</td>
            <td>{new Date(user.createdAt).toLocaleDateString()}</td>
            <td>
              <button type="button" onClick={() => onView(user.id)}>View</button>
              <button type="button" onClick={() => onEdit(user)}>Edit</button>
              {user.status === 'inactive' ? (
                <button type="button" onClick={() => onActivate(user)}>Activate</button>
              ) : (
                <button type="button" onClick={() => onDelete(user)}>Delete</button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
