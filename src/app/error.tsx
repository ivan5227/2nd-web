'use client';

import { useEffect } from 'react';
import { CircleAlert, RotateCcw } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="shell status-page">
      <CircleAlert size={44} />
      <h1>Не удалось загрузить данные</h1>
      <p>Попробуй обновить страницу ещё раз.</p>
      <button className="button button-primary" onClick={reset}><RotateCcw size={18} />Повторить</button>
    </main>
  );
}
