// Safe to import from both server and client code (no Node APIs here).

// How many invited students said they're going. Only people who are still
// invited count, in case the organizer removed someone after they answered.
export function countGoing(group) {
  return group.invitees.filter((email) => group.rsvps?.[email] === 'going').length;
}