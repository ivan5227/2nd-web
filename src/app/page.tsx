import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { getPokemons, getRegions, getTypes } from '@/lib/api';

export const dynamic = 'force-dynamic';

type HomeProps = {
  searchParams: Promise<{ q?: string }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const { q = '' } = await searchParams;
  const [pokemons, types, regions] = await Promise.all([
    getPokemons(q),
    getTypes(),
    getRegions(),
  ]);

  return (
    <main>
      <section className="shell hero">
        <p className="overline">Учебный проект</p>
        <h1>Мой Pokédex</h1>
        <p className="hero-lead">
          Здесь можно найти покемона и посмотреть его тип, регион, рост и вес.
        </p>
        <form className="search-form" action="/" role="search">
          <Search size={20} aria-hidden="true" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Например, Пикачу или 25"
            aria-label="Найти покемона"
          />
          <button className="button button-primary" type="submit">Найти</button>
        </form>
      </section>

      <section className="shell catalog-section" aria-labelledby="catalog-title">
        <div className="section-heading">
          <h2 id="catalog-title">{q ? `Результаты поиска: «${q}»` : 'Все покемоны'}</h2>
          {q && <Link className="text-link" href="/"><X size={17} />Сбросить поиск</Link>}
        </div>

        {pokemons.length === 0 ? (
          <div className="empty-state">
            <h3>Ничего не найдено</h3>
            <p>Попробуй другое имя или номер.</p>
            <Link className="button button-primary" href="/">Показать всех</Link>
          </div>
        ) : (
          <div className="pokemon-grid">
            {pokemons.map((pokemon, index) => (
              <Link className="pokemon-card" href={`/pokemon/${pokemon.slug}`} key={pokemon.id}>
                <div className="card-image-wrap">
                  <span className="pokemon-number">№ {String(pokemon.number).padStart(3, '0')}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={pokemon.imageUrl} alt={pokemon.name} className="card-image" loading={index < 3 ? 'eager' : 'lazy'} />
                </div>
                <div className="card-body">
                  <h3>{pokemon.name}</h3>
                  <p>{pokemon.region.name}</p>
                  <div className="type-list" aria-label="Типы">
                    {pokemon.types.map((type) => (
                      <span className="type-chip" key={type.id}><i style={{ backgroundColor: type.color }} />{type.name}</span>
                    ))}
                  </div>
                  <span className="card-action">Подробнее →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="shell simple-section" id="types" aria-labelledby="types-title">
        <h2 id="types-title">Типы покемонов</h2>
        <p className="section-description">У каждого покемона есть один или несколько типов.</p>
        <div className="type-grid">
          {types.map((type) => (
            <article className="type-card" key={type.id}>
              <h3><span className="type-swatch" style={{ backgroundColor: type.color }} />{type.name}</h3>
              <p>{type.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="shell simple-section" id="regions" aria-labelledby="regions-title">
        <h2 id="regions-title">Регионы</h2>
        <p className="section-description">Покемоны живут в разных регионах.</p>
        <div className="region-list">
          {regions.map((region) => (
            <article className="region-row" key={region.id}>
              <h3>{region.name}</h3>
              <p>{region.description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
