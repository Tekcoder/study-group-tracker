'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RsvpButtons({ groupId, initialStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus ?? null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function answer(next) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/groups/${groupId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error || 'Couldn’t save your answer. Try again.');
        return;
      }
      setStatus(next);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rsvp" role="group" aria-label="Are you going?">
      <button
        type="button" className="btn btn-quiet" disabled={busy}
        aria-pressed={status === 'going'} onClick={() => answer('going')}
      >
        Going
      </button>
      <button
        type="button" className="btn btn-quiet" disabled={busy}
        aria-pressed={status === 'not-going'} onClick={() => answer('not-going')}
      >
        Can’t go
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}