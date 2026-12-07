'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TOPICS } from '@/lib/constants';

function Field({ id, label, error, children }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function GroupForm({ mode = 'create', groupId, initial, directory }) {
  const isEdit = mode === 'edit';
  const router = useRouter();
  const [values, setValues] = useState({
    groupName: initial?.groupName ?? '',
    topic: initial?.topic ?? '',
    date: initial?.date ?? '',
    time: initial?.time ?? '',
    location: initial?.location ?? '',
  });
  const [invitees, setInvitees] = useState(initial?.invitees ?? []);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const nameByEmail = useMemo(() => new Map(directory.map((s) => [s.email, s.name])), [directory]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return directory;
    return directory.filter((s) => s.name.toLowerCase().includes(q) || s.email.includes(q));
  }, [query, directory]);

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));
  const toggle = (email) =>
    setInvitees((list) => (list.includes(email) ? list.filter((e) => e !== email) : [...list, email]));

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    setErrors({});
    setFormError('');
    try {
      const res = await fetch(isEdit ? `/api/groups/${groupId}` : '/api/groups', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, invitees }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(json.fieldErrors ?? {});
        setFormError(json.error || 'Couldn’t save the session. Try again.');
        return;
      }
      router.push('/groups');
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!window.confirm('Delete this study session? Invited students will no longer see it.')) return;
    setBusy(true);
    const res = await fetch(`/api/groups/${groupId}`, { method: 'DELETE' });
    setBusy(false);
    if (!res.ok) {
      const json = await res.json().catch(() => ({}));
      setFormError(json.error || 'Couldn’t delete the session. Try again.');
      return;
    }
    router.push('/groups');
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="form form-wide" noValidate>
      {formError && <p className="alert" role="alert">{formError}</p>}

      <Field id="groupName" label="Group name" error={errors.groupName}>
        <input
          id="groupName" value={values.groupName} onChange={update('groupName')}
          maxLength={80} placeholder="e.g. Tuesday Linux Lab" required
          aria-invalid={!!errors.groupName} aria-describedby={errors.groupName ? 'groupName-error' : undefined}
        />
      </Field>

      <Field id="topic" label="Topic" error={errors.topic}>
        <select id="topic" value={values.topic} onChange={update('topic')} required aria-invalid={!!errors.topic}>
          <option value="" disabled>Choose a topic</option>
          {TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Field>

      <div className="row">
        <Field id="date" label="Meeting date" error={errors.date}>
          <input id="date" type="date" value={values.date} onChange={update('date')} required aria-invalid={!!errors.date} />
        </Field>
        <Field id="time" label="Time" error={errors.time}>
          <input id="time" type="time" value={values.time} onChange={update('time')} required aria-invalid={!!errors.time} />
        </Field>
      </div>

      <Field id="location" label="Location (optional)" error={errors.location}>
        <input
          id="location" value={values.location} onChange={update('location')}
          maxLength={100} placeholder="e.g. Room 204 or a video call link"
          aria-invalid={!!errors.location} aria-describedby={errors.location ? 'location-error' : undefined}
        />
      </Field>

      <fieldset className={`field${errors.invitees ? ' has-error' : ''}`}>
        <legend>Invited students</legend>
        <div className="chips" aria-live="polite">
          {invitees.length === 0 && <p className="hint">No one invited yet. Pick students from the list below.</p>}
          {invitees.map((email) => {
            const name = nameByEmail.get(email) ?? email;
            return (
              <button key={email} type="button" className="chip" onClick={() => toggle(email)} aria-label={`Remove ${name}`}>
                {name}<span aria-hidden="true">×</span>
              </button>
            );
          })}
        </div>
        <input
          type="search" className="picker-search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email" aria-label="Search students"
        />
        <ul className="picker">
          {filtered.map((s) => (
            <li key={s.email}>
              <label>
                <input type="checkbox" checked={invitees.includes(s.email)} onChange={() => toggle(s.email)} />
                <span className="picker-name">{s.name}</span>
                <span className="picker-email">{s.email}</span>
              </label>
            </li>
          ))}
          {filtered.length === 0 && <li className="hint picker-none">No students match “{query}”.</li>}
        </ul>
        {errors.invitees && <p className="error">{errors.invitees}</p>}
      </fieldset>

      <div className="actions">
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Create study session'}
        </button>
        <Link className="btn btn-quiet" href={isEdit ? '/groups' : '/'}>Cancel</Link>
        {isEdit && (
          <button className="btn btn-danger" type="button" onClick={onDelete} disabled={busy}>
            Delete session
          </button>
        )}
      </div>
    </form>
  );
}
