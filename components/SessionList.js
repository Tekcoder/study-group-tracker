import Link from 'next/link';
import TopicBadge from './TopicBadge';
import RsvpButtons from './RsvpButtons';
import { formatDate, formatTime } from '@/lib/format';
import { countGoing } from '@/lib/rsvp';
export default function SessionList({ groups, userId, userEmail, empty }) {
  if (!groups.length) return <p className="empty">{empty}</p>;
  return (
    <ul className="sessions">
      {groups.map((g) => {
        const mine = g.createdBy === userId;
        return (
          <li key={g.id} className="session">
            <div className="session-when">
              <span className="session-date">{formatDate(g.date)}</span>
              <span className="session-time">{formatTime(g.time)}</span>
            </div>
            <div className="session-what">
              <span className="session-name">{g.groupName}</span>
              <span className="session-meta">
                <TopicBadge topic={g.topic} />
                <span>{countGoing(g)} of {g.invitees.length} going</span>
                {g.location && <span>{g.location}</span>}
                <span>{mine ? 'You’re organizing' : 'You’re invited'}</span>
                <a href={`/api/groups/${g.id}/ics`}>Add to calendar</a>
              </span>
            </div>
            {mine
              ? <Link className="btn btn-quiet" href={`/groups/${g.id}/edit`}>Edit</Link>
              : <RsvpButtons groupId={g.id} initialStatus={g.rsvps?.[userEmail]} />}
          </li>
        );
      })}
    </ul>
  );
}
