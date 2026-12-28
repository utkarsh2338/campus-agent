import { useEffect, useState } from 'react';

export default function App() {
  const [status, setStatus] = useState('checking...');

  useEffect(() => {
    fetch('/api/health')
      .then((res) => setStatus(res.ok ? 'connected' : 'not reachable'))
      .catch(() => setStatus('not reachable'));
  }, []);

  // TODO (Step 9): the event form, event list and staff report.
  return (
    <main>
      <h1>Campus event booking</h1>
      <p>Server: {status}</p>
    </main>
  );
}
