import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="shell status-page">
      <span className="empty-mark" aria-hidden="true">404</span>
      <h1>Такого покемона нет</h1>
      <p>Возможно, адрес страницы написан неправильно.</p>
      <Link className="button button-primary" href="/">← Назад к списку</Link>
    </main>
  );
}
