'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { TOPIC_COLORS } from '@/lib/constants';
import { formatDate, formatTime, toDateKey } from '@/lib/format';
import TopicBadge from './TopicBadge';
import { countGoing } from '@/lib/rsvp';
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const MAX_CHIPS = 3;

export default function CalendarView({ groups, userId, initialMonth }) {
  // Start from the month the server rendered, then switch to the viewer's own
  // month after hydration, so server and browser HTML always match.
  const [cursor, setCursor] = useState(initialMonth);
  const [todayKey, setTodayKey] = useState(null);
  const [selected, setSelected] = useState(null);

  // "Today" comes from the viewer's own clock, set after hydration.
  useEffect(() => {
    const d = new Date();
    const key = toDateKey(d.getFullYear(), d.getMonth(), d.getDate());
    setTodayKey(key);
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
    setSelected((s) => s ?? key);
  }, []);

  const byDate = useMemo(() => {
    const map = new Map();
    for (const g of groups) {
      if (!map.has(g.date)) map.set(g.date, []);
      map.get(g.date).push(g);
    }
    for (const list of map.values()) list.sort((a, b) => a.time.localeCompare(b.time));
    return map;
  }, [groups]);

  const cells = useMemo(() => {
    const lead = new Date(cursor.y, cursor.m, 1).getDay();
    const days = new Date(cursor.y, cursor.m + 1, 0).getDate();
    const out = Array.from({ length: lead }, () => null);
    for (let d = 1; d <= days; d++) out.push(toDateKey(cursor.y, cursor.m, d));
    while (out.length % 7) out.push(null);
    return out;
  }, [cursor]);

  const shift = (delta) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const goToday = () => {
    const d = new Date();
    setCursor({ y: d.getFullYear(), m: d.getMonth() });
    setSelected(toDateKey(d.getFullYear(), d.getMonth(), d.getDate()));
  };

  const selectedSessions = selected ? byDate.get(selected) ?? [] : [];

  return (
    <div className="calendar-layout">
      <section className="calendar" aria-label="Study session calendar">
        <div className="calendar-head">
          <h2>{monthFmt.format(new Date(cursor.y, cursor.m, 1))}</h2>
          <div className="calendar-nav">
            <button type="button" className="btn btn-quiet" onClick={() => shift(-1)} aria-label="Previous month">‹</button>
            <button type="button" className="btn btn-quiet" onClick={goToday}>Today</button>
            <button type="button" className="btn btn-quiet" onClick={() => shift(1)} aria-label="Next month">›</button>
          </div>
        </div>

        <div className="calendar-grid" role="grid">
          {WEEKDAYS.map((w) => <div key={w} className="weekday" role="columnheader">{w}</div>)}
          {cells.map((key, i) => {
            if (!key) return <div key={`blank-${i}`} className="day blank" aria-hidden="true" />;
            const list = byDate.get(key) ?? [];
            const dayNum = Number(key.slice(8));
            const classes = ['day', key === todayKey && 'today', key === selected && 'selected', list.length && 'busy']
              .filter(Boolean).join(' ');
            return (
              <button
                key={key} type="button" className={classes} onClick={() => setSelected(key)}
                aria-pressed={key === selected}
                aria-label={`${formatDate(key)}, ${list.length ? `${list.length} session${list.length > 1 ? 's' : ''}` : 'no sessions'}`}
              >
                <span className="day-num">{dayNum}</span>
                <span className="day-chips">
                  {list.slice(0, MAX_CHIPS).map((g) => (
                    <span key={g.id} className="day-chip" style={{ '--topic': TOPIC_COLORS[g.topic] }}>
                      <span className="day-chip-text">{formatTime(g.time)} {g.groupName}</span>
                    </span>
                  ))}
                  {list.length > MAX_CHIPS && <span className="day-more">+{list.length - MAX_CHIPS} more</span>}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <aside className="day-panel" aria-live="polite">
        <h2>{selected ? formatDate(selected) : 'Pick a day'}</h2>
        {selected && selectedSessions.length === 0 && (
          <p className="empty">
            Nothing scheduled. <Link href="/groups/new">Create a study group</Link> for this day.
          </p>
        )}
        <ul className="panel-list">
          {selectedSessions.map((g) => (
            <li key={g.id} className="panel-item" style={{ '--topic': TOPIC_COLORS[g.topic] }}>
              <span className="panel-time">{formatTime(g.time)}</span>
              <span className="panel-name">{g.groupName}</span>
              <span className="session-meta">
                <TopicBadge topic={g.topic} />
                <span>{countGoing(g)} of {g.invitees.length} going</span>
              </span>
              <a href={`/api/groups/${g.id}/ics`}>Add to calendar</a>
              {g.createdBy === userId
                ? <Link className="btn btn-quiet" href={`/groups/${g.id}/edit`}>Edit session</Link>
                : <span className="hint">You’re invited</span>}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
