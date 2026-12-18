import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Мой Pokédex',
    template: '%s — Мой Pokédex',
  },
  description: 'Простой учебный справочник покемонов.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <div className="shell header-inner">
            <Link className="brand" href="/" aria-label="Мой Pokédex — на главную">
              <span className="brand-mark" aria-hidden="true"><span /></span>
              <span>Мой Pokédex</span>
            </Link>
            <nav className="main-nav" aria-label="Основная навигация">
              <Link href="/">Покемоны</Link>
              <Link href="/admin">Редактор</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="site-footer">
          <div className="shell footer-inner">
            <p>Учебный проект о покемонах</p>
            <p>Данные и изображения: PokeAPI / Nintendo, Game Freak</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
