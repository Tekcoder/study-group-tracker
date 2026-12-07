import { NextResponse } from 'next/server';
import { updateJson } from '@/lib/db';
import { FILES } from '@/lib/constants';
import { getSessionUser } from '@/lib/auth';
import { jsonError, readBody } from '@/lib/http';

const STATUSES = ['going', 'not-going'];

// Lets an invited student say whether they're coming to a study session.
// Answers are saved on the session as { "student@email": "going" | "not-going" }.
export async function POST(request, { params }) {
  const user = await getSessionUser();
  if (!user) return jsonError('Log in to continue.', 401);

  const { id } = await params;
  const { status } = await readBody(request);
  if (!STATUSES.includes(status)) return jsonError('Choose going or not going.');

  const result = await updateJson(FILES.groups, (groups) => {
    const group = groups.find((g) => g.id === id);
    if (!group || !group.invitees.includes(user.email)) {
      return { error: 'Study session not found.', status: 404 };
    }
    group.rsvps = { ...(group.rsvps ?? {}), [user.email]: status };
    return { rsvps: group.rsvps };
  });

  if (result.error) return jsonError(result.error, result.status);
  return NextResponse.json({ rsvps: result.rsvps });
}