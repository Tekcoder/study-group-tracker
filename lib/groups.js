import { readJson } from './db';
import { FILES, TOPICS } from './constants';

const sortBySchedule = (a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`);

export function canView(group, user) {
  return group.createdBy === user.id || group.invitees.includes(user.email);
}

export function canEdit(group, user) {
  return group.createdBy === user.id;
}

// Sessions the user created or was invited to, soonest first.
export async function getVisibleGroups(user) {
  const groups = await readJson(FILES.groups);
  return groups.filter((g) => canView(g, user)).sort(sortBySchedule);
}

export async function getGroupById(id) {
  const groups = await readJson(FILES.groups);
  return groups.find((g) => g.id === id) ?? null;
}

/** Returns { value, errors }. `errors` is empty when the input is valid. */
export function validateGroup(body, directoryEmails) {
  const errors = {};
  const groupName = String(body.groupName ?? '').trim();
  const topic = String(body.topic ?? '').trim();
  const date = String(body.date ?? '').trim();
  const time = String(body.time ?? '').trim();
  const location = String(body.location ?? '').trim();
  const invitees = Array.isArray(body.invitees)
    ? [...new Set(body.invitees.map((e) => String(e).trim().toLowerCase()).filter(Boolean))]
    : [];

  if (!groupName) errors.groupName = 'Enter a group name.';
  else if (groupName.length > 80) errors.groupName = 'Keep the group name under 80 characters.';

  if (!TOPICS.includes(topic)) errors.topic = 'Choose a topic.';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    errors.date = 'Enter a meeting date.';
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) errors.time = 'Enter a meeting time.';
  if (location.length > 100) errors.location = 'Keep the location under 100 characters.';

  if (invitees.length === 0) {
    errors.invitees = 'Invite at least one student.';
  } else {
    const unknown = invitees.filter((e) => !directoryEmails.has(e));
    if (unknown.length) errors.invitees = `These people aren't in the student list: ${unknown.join(', ')}`;
  }

  return { value: { groupName, topic, date, time, location, invitees }, errors };
}
