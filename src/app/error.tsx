'use client';
import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div className="card max-w-md p-8">
        <h1 className="h2">{offline ? 'Internet connection required' : 'Something went wrong'}</h1>
        <p className="mt-2 text-sm muted">{offline ? 'Please reconnect to continue learning.' : 'An unexpected error occurred. Please try again.'}</p>
        <button className="btn-primary mt-6" onClick={reset}>Try again</button>
      </div>
    </div>
  );
}
