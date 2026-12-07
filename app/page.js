import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { getVisibleGroups } from '@/lib/groups';
import { toDateKey } from '@/lib/format';
import SessionList from '@/components/SessionList';

const ACTIONS = [
  { href: '/groups/new', title: 'Create a study group', text: 'Pick a topic, a time, and who to invite.', primary: true },
  { href: '/groups', title: 'Edit a study session', text: 'Change the details or invitations for sessions you organize.' },
  { href: '/calendar', title: 'Calendar', text: 'See every session you’re part of, month by month.' },
  { href: '/profile', title: 'Edit profile', text: 'Update your name, email, or password.' },
];

export default async function HomePage() {
  const user = await requireUser();
  const groups = await getVisibleGroups(user);
  const now = new Date();
  const today = toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
  const upcoming = groups.filter((g) => g.date >= today).slice(0, 4);
  const firstName = user.name.split(' ')[0];

  return (
    <div className="home">
      <section className="home-intro">
        <h1>Hi {firstName}, what are we studying?</h1>
        <ul className="action-list">
          {ACTIONS.map((a) => (
            <li key={a.href}>
              <Link href={a.href} className={`action${a.primary ? ' action-primary' : ''}`}>
                <span className="action-title">{a.title}</span>
                <span className="action-text">{a.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-upcoming" aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading">Coming up</h2>
        <SessionList
          groups={upcoming}
          userId={user.id}
          userEmail={user.email}
          empty="No upcoming sessions. Create a study group to get one on the calendar."
        />
        {groups.length > 0 && <Link href="/calendar" className="text-link">Open the calendar</Link>}
      </section>
    </div>
  );
}
