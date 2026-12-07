import { getSessionUser } from '@/lib/auth';
import { canView, getGroupById } from '@/lib/groups';
import { jsonError } from '@/lib/http';

// Calendar (.ics) text must escape backslashes, commas, semicolons and line breaks.
const escapeText = (value) =>
  String(value).replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');

// "2026-12-10" + "18:30" -> "20261210T183000"
const toIcsDateTime = (date, time) => `${date.replace(/-/g, '')}T${time.replace(':', '')}00`;

// Sessions don't store an end time yet, so assume they last one hour.
function oneHourLater(date, time) {
  const [y, m, d] = date.split('-').map(Number);
  const [h, min] = time.split(':').map(Number);
  const end = new Date(Date.UTC(y, m - 1, d, h + 1, min)).toISOString(); // handles midnight rollover
  return toIcsDateTime(end.slice(0, 10), end.slice(11, 16));
}

// Downloads a study session as a calendar file that Google Calendar,
// Outlook and Apple Calendar can import.
export async function GET(_request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);

  const { id } = await params;
  const group = await getGroupById(id);
  if (!group || !canView(group, user)) return jsonError('Study session not found.', 404);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Study Group Tracker//EN',
    'BEGIN:VEVENT',
    `UID:${group.id}@study-group-tracker`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${toIcsDateTime(group.date, group.time)}`,
    `DTEND:${oneHourLater(group.date, group.time)}`,
    `SUMMARY:${escapeText(`${group.groupName} (${group.topic})`)}`,
    ...(group.location ? [`LOCATION:${escapeText(group.location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return new Response(`${lines.join('\r\n')}\r\n`, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="study-session-${group.id.slice(0, 8)}.ics"`,
    },
  });
}