import { useState } from 'react';

const EMPTY_USER = {
  firstName: '',
  lastName: '',
  email: '',
  role: 'viewer',
};

// One field of the form: a label, an input and an error message.
function Field({ label, error, children }) {
  return (
    <div>
      <label>
        {label} {children}
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

// A form to edit a user. If no user is given, it is a form for a new user.
export default function UserForm({ user, onSave, onCancel }) {
  const [values, setValues] = useState(user ?? EMPTY_USER);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // Remember what was typed. The input's name tells us which value to change.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((oldValues) => ({ ...oldValues, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // don't let the browser reload the page
    setSaving(true);
    setError('');
    setFieldErrors({});

    try {
      await onSave(values);
    } catch (err) {
      console.error(err);
      const cannotReachApi = err instanceof TypeError;
      setError(cannotReachApi ? 'Could not save the user. Is the backend running?' : err.message);
      setFieldErrors(err.fieldErrors ?? {});
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2>{user ? 'Edit user' : 'New user'}</h2>

      {error && <p role="alert">{error}</p>}

      <Field label="First name" error={fieldErrors.firstName}>
        <input name="firstName" value={values.firstName} onChange={handleChange} />
      </Field>

      <Field label="Last name" error={fieldErrors.lastName}>
        <input name="lastName" value={values.lastName} onChange={handleChange} />
      </Field>

      <Field label="Email" error={fieldErrors.email}>
        <input name="email" type="email" value={values.email} onChange={handleChange} />
      </Field>

      <Field label="Role" error={fieldErrors.role}>
        <select name="role" value={values.role} onChange={handleChange}>
          <option value="admin">admin</option>
          <option value="viewer">viewer</option>
          <option value="graduate">graduate</option>
        </select>
      </Field>

      {user && (
        <Field label="Status" error={fieldErrors.status}>
          <select name="status" value={values.status} onChange={handleChange}>
            <option value="active">active</option>
            <option value="pending">pending</option>
            <option value="inactive">inactive</option>
          </select>
        </Field>
      )}

      <button type="submit" disabled={saving}>Save</button>
      <button type="button" onClick={onCancel} disabled={saving}>Cancel</button>
    </form>
  );
}
