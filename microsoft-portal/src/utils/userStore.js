const KEYS = {
  addedUsers: 'ms_m365_added_users_v1',
  deletedUsers: 'ms_m365_deleted_users_v1',
  guestUsers: 'ms_m365_guest_users_v1',
  contacts: 'ms_m365_contacts_v1',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
}

export function getAddedUsers() {
  return readJson(KEYS.addedUsers, []);
}

export function addCreatedUser(user) {
  const existing = getAddedUsers();
  const next = [user, ...existing.filter((u) => u.username.toLowerCase() !== user.username.toLowerCase())];
  writeJson(KEYS.addedUsers, next);
  return next;
}

export function removeAddedUserByUsername(username) {
  const target = (username || '').toLowerCase();
  const next = getAddedUsers().filter((u) => (u.username || '').toLowerCase() !== target);
  writeJson(KEYS.addedUsers, next);
  return next;
}

export function getDeletedUsers() {
  return readJson(KEYS.deletedUsers, []);
}

export function moveUsersToDeleted(usersToMove) {
  const existing = getDeletedUsers();
  const nowLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const map = new Map(existing.map((u) => [u.username.toLowerCase(), u]));
  usersToMove.forEach((u) => {
    const key = (u.username || '').toLowerCase();
    map.set(key, {
      ...u,
      deletedOn: nowLabel,
      deletedAtTs: Date.now(),
    });
    removeAddedUserByUsername(u.username);
  });
  const next = Array.from(map.values());
  writeJson(KEYS.deletedUsers, next);
  return next;
}

export function restoreDeletedUsers(usernames) {
  const targetSet = new Set(usernames.map((u) => u.toLowerCase()));
  const current = getDeletedUsers();
  const restored = [];
  const remaining = [];
  current.forEach((u) => {
    if (targetSet.has((u.username || '').toLowerCase())) {
      const cleanUser = { ...u };
      delete cleanUser.deletedOn;
      delete cleanUser.deletedAtTs;
      restored.push(cleanUser);
    } else {
      remaining.push(u);
    }
  });
  writeJson(KEYS.deletedUsers, remaining);
  restored.forEach((u) => addCreatedUser(u));
  return { restored, remaining };
}

export function permanentlyDeleteUsers(usernames) {
  const targetSet = new Set(usernames.map((u) => u.toLowerCase()));
  const next = getDeletedUsers().filter(
    (u) => !targetSet.has((u.username || '').toLowerCase())
  );
  writeJson(KEYS.deletedUsers, next);
  return next;
}

const DEFAULT_GUEST_USERS = [
  {
    id: 'guest-nagib-ahmed',
    name: 'nagib.ahmed',
    email: 'nagib.ahmed_eiac.gov.ae#EXT#@halalfood2021.onmicrosoft.com',
    company: 'EIAC',
    invitedOn: 'Mar 14, 2026',
    status: 'Accepted',
  },
];

export function getGuestUsers() {
  const stored = readJson(KEYS.guestUsers, null);
  return Array.isArray(stored) ? stored : DEFAULT_GUEST_USERS;
}

export function saveGuestUsers(list) {
  writeJson(KEYS.guestUsers, list);
  return list;
}

const DEFAULT_CONTACTS = [
  {
    id: 'contact-1',
    displayName: 'EIAC Accreditation Desk',
    email: 'accreditation@eiac.gov.ae',
    company: 'Emirates International Accreditation Centre',
    phone: '+971 4 302 7445',
    type: 'Mail contact',
  },
  {
    id: 'contact-2',
    displayName: 'HFA External Legal Counsel',
    email: 'legal@halalfoodfoundation.co.uk',
    company: 'Halal Food Foundation',
    phone: '+44 20 8446 7127',
    type: 'Mail contact',
  },
];

export function getContacts() {
  const stored = readJson(KEYS.contacts, null);
  return Array.isArray(stored) ? stored : DEFAULT_CONTACTS;
}

export function saveContacts(list) {
  writeJson(KEYS.contacts, list);
  return list;
}
