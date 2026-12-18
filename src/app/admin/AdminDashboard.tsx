'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { LoaderCircle } from 'lucide-react';
import type { EntityName, PokemonDTO, PokemonTypeDTO, RegionDTO } from '@/lib/types';
import { PokemonForm, RegionForm, TypeForm } from './forms';

const sections: Record<EntityName, { label: string; newTitle: string }> = {
  pokemons: { label: 'Покемоны', newTitle: 'Новый покемон' },
  types: { label: 'Типы', newTitle: 'Новый тип' },
  regions: { label: 'Регионы', newTitle: 'Новый регион' },
};

type Item = PokemonDTO | PokemonTypeDTO | RegionDTO;

export function AdminDashboard() {
  const [active, setActive] = useState<EntityName>('pokemons');
  const [pokemons, setPokemons] = useState<PokemonDTO[]>([]);
  const [types, setTypes] = useState<PokemonTypeDTO[]>([]);
  const [regions, setRegions] = useState<RegionDTO[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [revision, setRevision] = useState(0);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const responses = await Promise.all([
        fetch('/api/pokemons', { cache: 'no-store' }),
        fetch('/api/types', { cache: 'no-store' }),
        fetch('/api/regions', { cache: 'no-store' }),
      ]);
      if (responses.some((response) => !response.ok)) throw new Error('Не удалось получить данные');
      const [pokemonData, typeData, regionData] = await Promise.all(responses.map((response) => response.json()));
      setPokemons(pokemonData);
      setTypes(typeData);
      setRegions(regionData);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось загрузить данные');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  const items: Item[] = active === 'pokemons' ? pokemons : active === 'types' ? types : regions;
  const selected = items.find((item) => item.id === selectedId);
  const counts = { pokemons: pokemons.length, types: types.length, regions: regions.length };

  async function saveRecord(payload: Record<string, unknown>, id?: string) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(id ? `/api/${active}/${id}` : `/api/${active}`, {
        method: id ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        const fieldErrors = result.details?.fieldErrors as Record<string, string[]> | undefined;
        const firstFieldError = fieldErrors ? Object.values(fieldErrors).flat()[0] : undefined;
        throw new Error(firstFieldError || result.error || 'Проверь поля формы');
      }
      await loadData();
      setSelectedId(result.id);
      setNotice(id ? 'Изменения сохранены.' : 'Новая запись добавлена.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Не удалось сохранить запись');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="admin-page">
      <div className="shell admin-heading">
        <div>
          <h1>Редактор сайта</h1>
          <p>Здесь можно добавить запись или изменить уже существующую.</p>
        </div>
        <Link className="button button-secondary" href="/" target="_blank">Открыть сайт</Link>
      </div>

      <div className="shell admin-tabs" role="tablist" aria-label="Что редактируем">
        {(Object.keys(sections) as EntityName[]).map((name) => (
          <button
            key={name}
            role="tab"
            aria-selected={active === name}
            className={active === name ? 'active' : ''}
            onClick={() => { setActive(name); setSelectedId(null); setError(''); setNotice(''); }}
          >
            {sections[name].label} ({counts[name]})
          </button>
        ))}
      </div>

      <div className="shell admin-workspace">
        <aside className="record-browser" aria-label="Список записей">
          <div className="record-browser-heading">
            <span>Записей: {items.length}</span>
            <button className="text-link" onClick={() => void loadData()}>Обновить</button>
          </div>
          <button className="new-record" onClick={() => { setSelectedId(null); setNotice(''); setError(''); }}>+ Добавить запись</button>
          {loading ? (
            <div className="admin-loading"><LoaderCircle className="spin" />Загрузка…</div>
          ) : items.length === 0 ? (
            <p className="admin-empty">Записей пока нет.</p>
          ) : (
            <div className="record-list">
              {items.map((item) => (
                <button className={selectedId === item.id ? 'selected' : ''} key={item.id} onClick={() => { setSelectedId(item.id); setNotice(''); setError(''); }}>
                  {'number' in item && <span>№ {String(item.number).padStart(3, '0')}</span>}
                  <strong>{item.name}</strong>
                  <small>{item.slug}</small>
                </button>
              ))}
            </div>
          )}
        </aside>

        <section className="editor-panel" aria-label="Форма записи">
          <div className="editor-heading">
            <h2>{selected ? `Изменить: ${selected.name}` : sections[active].newTitle}</h2>
            {selected && <button className="text-link" onClick={() => setSelectedId(null)}>Добавить новую</button>}
          </div>
          {error && <div className="form-message error" role="alert">{error}<button onClick={() => setError('')} aria-label="Закрыть ошибку">×</button></div>}
          {notice && <div className="form-message success" role="status">{notice}</div>}

          {!loading && active === 'pokemons' && (
            regions.length && types.length ? (
              <PokemonForm key={`${selectedId ?? 'new'}-${revision}`} pokemon={selected as PokemonDTO | undefined} regions={regions} types={types} saving={saving} onSave={saveRecord} />
            ) : <p className="admin-empty">Сначала добавь хотя бы один регион и один тип.</p>
          )}
          {!loading && active === 'types' && <TypeForm key={`${selectedId ?? 'new'}-${revision}`} type={selected as PokemonTypeDTO | undefined} saving={saving} onSave={saveRecord} />}
          {!loading && active === 'regions' && <RegionForm key={`${selectedId ?? 'new'}-${revision}`} region={selected as RegionDTO | undefined} saving={saving} onSave={saveRecord} />}
        </section>
      </div>
    </main>
  );
}
