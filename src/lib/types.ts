export type RegionDTO = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type PokemonTypeDTO = {
  id: string;
  name: string;
  slug: string;
  color: string;
  description: string;
};

export type PokemonDTO = {
  id: string;
  number: number;
  slug: string;
  name: string;
  description: string;
  height: number;
  weight: number;
  imageUrl: string;
  regionId: string;
  typeIds: string[];
  region: RegionDTO;
  types: PokemonTypeDTO[];
  updatedAt: string;
};

export type EntityName = 'pokemons' | 'types' | 'regions';

export type ApiError = {
  error: string;
  details?: unknown;
};
