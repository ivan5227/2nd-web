import { headers } from 'next/headers';
import type { PokemonDTO, PokemonTypeDTO, RegionDTO } from './types';

async function fetchApi(path: string) {
  const requestHeaders = await headers();
  const host = requestHeaders.get('host') ?? `localhost:${process.env.PORT || 7100}`;
  const protocol = requestHeaders.get('x-forwarded-proto') ?? 'http';
  return fetch(`${protocol}://${host}/api${path}`, { cache: 'no-store' });
}

async function readJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`API вернул ошибку ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getPokemons(query = '') {
  const suffix = query ? `?q=${encodeURIComponent(query)}` : '';
  return readJson<PokemonDTO[]>(await fetchApi(`/pokemons${suffix}`));
}

export async function getPokemon(slug: string) {
  const response = await fetchApi(`/pokemons/${encodeURIComponent(slug)}`);
  if (response.status === 404) return null;
  return readJson<PokemonDTO>(response);
}

export async function getTypes() {
  return readJson<PokemonTypeDTO[]>(await fetchApi('/types'));
}

export async function getRegions() {
  return readJson<RegionDTO[]>(await fetchApi('/regions'));
}
