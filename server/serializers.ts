import type { Pokemon, PokemonType, Prisma, Region } from '@prisma/client';
import type { PokemonDTO, PokemonTypeDTO, RegionDTO } from '../src/lib/types';

export function serializeRegion(region: Region): RegionDTO {
  return {
    id: region.id,
    name: region.name,
    slug: region.slug,
    description: region.description,
  };
}

export function serializeType(type: PokemonType): PokemonTypeDTO {
  return {
    id: type.id,
    name: type.name,
    slug: type.slug,
    color: type.color,
    description: type.description,
  };
}

export type PokemonWithRelations = Prisma.PokemonGetPayload<{
  include: { region: true; types: true };
}>;

export function serializePokemon(pokemon: PokemonWithRelations): PokemonDTO {
  return {
    id: pokemon.id,
    number: pokemon.number,
    slug: pokemon.slug,
    name: pokemon.name,
    description: pokemon.description,
    height: pokemon.height,
    weight: pokemon.weight,
    imageUrl: pokemon.imageUrl,
    regionId: pokemon.regionId,
    typeIds: pokemon.typeIds,
    region: serializeRegion(pokemon.region),
    types: pokemon.types.map(serializeType),
    updatedAt: pokemon.updatedAt.toISOString(),
  };
}

export type PokemonRecord = Pokemon;
