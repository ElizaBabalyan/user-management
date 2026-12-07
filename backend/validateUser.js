const ROLES = ['admin', 'viewer', 'graduate'];
const EMAIL_PATTERN = /^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

// Return clean text: no spaces at the ends, and no "null characters",
// which PostgreSQL can't store. Anything that isn't text becomes ''.
function cleanText(value) {
  return typeof value === 'string' ? value.replaceAll('\0', '').trim() : '';
}

// Check the data for one user.
// Returns the clean user, and an object with a message for each wrong field.
export default function validateUser(body, allowedStatuses) {
  const user = {
    firstName: cleanText(body?.firstName),
    lastName: cleanText(body?.lastName),
    email: cleanText(body?.email).toLowerCase(),
    role: body?.role,
    status: body?.status,
  };
  const errors = {};

  if (user.firstName === '') {
    errors.firstName = 'First name is required.';
  } else if (user.firstName.length > 100) {
    errors.firstName = 'First name can have at most 100 characters.';
  }

  if (user.lastName === '') {
    errors.lastName = 'Last name is required.';
  } else if (user.lastName.length > 100) {
    errors.lastName = 'Last name can have at most 100 characters.';
  }

  if (user.email.length > 254 || !EMAIL_PATTERN.test(user.email)) {
    errors.email = 'A valid email is required.';
  }

  if (!ROLES.includes(user.role)) {
    errors.role = `Role must be one of: ${ROLES.join(', ')}.`;
  }

  if (!allowedStatuses.includes(user.status)) {
    errors.status = `Status must be one of: ${allowedStatuses.join(', ')}.`;
  }

  return { user, errors };
}
