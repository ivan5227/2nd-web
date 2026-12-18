import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPokemon } from '@/lib/api';

export const dynamic = 'force-dynamic';

type DetailProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: DetailProps): Promise<Metadata> {
  const { slug } = await params;
  const pokemon = await getPokemon(slug);
  return { title: pokemon?.name ?? 'Покемон не найден' };
}

export default async function PokemonPage({ params }: DetailProps) {
  const { slug } = await params;
  const pokemon = await getPokemon(slug);
  if (!pokemon) notFound();

  return (
    <main className="shell detail-page">
      <Link className="back-link" href="/">← Назад ко всем покемонам</Link>
      <article className="detail-hero">
        <div className="detail-visual">
          <span className="detail-number">№ {String(pokemon.number).padStart(3, '0')}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pokemon.imageUrl} alt={pokemon.name} />
        </div>
        <div className="detail-copy">
          <h1>{pokemon.name}</h1>
          <div className="type-list" aria-label="Типы">
            {pokemon.types.map((type) => <span className="type-chip" key={type.id}><i style={{ backgroundColor: type.color }} />{type.name}</span>)}
          </div>
          <p className="detail-description">{pokemon.description}</p>
          <dl className="fact-list">
            <div><dt>Рост</dt><dd>{pokemon.height.toLocaleString('ru-RU')} м</dd></div>
            <div><dt>Вес</dt><dd>{pokemon.weight.toLocaleString('ru-RU')} кг</dd></div>
            <div><dt>Регион</dt><dd>{pokemon.region.name}</dd></div>
          </dl>
        </div>
      </article>

      <section className="detail-region">
        <h2>О регионе {pokemon.region.name}</h2>
        <p>{pokemon.region.description}</p>
      </section>
    </main>
  );
}
