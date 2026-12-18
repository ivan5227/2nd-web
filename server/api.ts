import express, { type NextFunction, type Request, type Response } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { prisma } from './db';
import { serializePokemon, serializeRegion, serializeType } from './serializers';
import {
  pokemonPatchSchema,
  pokemonSchema,
  regionPatchSchema,
  regionSchema,
  typePatchSchema,
  typeSchema,
} from './validation';

export const api = express();
const includePokemonRelations = { region: true, types: true } as const;

api.use(express.json({ limit: '100kb' }));

api.get('/health', async (_req, res) => {
  await prisma.$runCommandRaw({ ping: 1 });
  res.json({ status: 'ok', database: 'MongoDB' });
});

api.get('/pokemons', async (req, res) => {
  const query = String(req.query.q ?? '').trim();
  const pokemons = await prisma.pokemon.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { slug: { contains: query, mode: 'insensitive' } },
            ...(/^\d+$/.test(query) ? [{ number: Number(query) }] : []),
          ],
        }
      : undefined,
    include: includePokemonRelations,
    orderBy: { number: 'asc' },
  });
  res.json(pokemons.map(serializePokemon));
});

api.get('/pokemons/:idOrSlug', async (req, res) => {
  const value = req.params.idOrSlug;
  const pokemons = await prisma.pokemon.findMany({
    where: /^[a-f\d]{24}$/i.test(value) ? { id: value } : { slug: value },
    include: includePokemonRelations,
    take: 1,
  });
  if (!pokemons[0]) {
    res.status(404).json({ error: 'Покемон не найден' });
    return;
  }
  res.json(serializePokemon(pokemons[0]));
});

api.post('/pokemons', async (req, res) => {
  const { regionId, typeIds, ...fields } = pokemonSchema.parse(req.body);
  const pokemon = await prisma.pokemon.create({
    data: {
      ...fields,
      region: { connect: { id: regionId } },
      types: { connect: typeIds.map((id) => ({ id })) },
    },
    include: includePokemonRelations,
  });
  res.status(201).json(serializePokemon(pokemon));
});

api.patch('/pokemons/:id', async (req, res) => {
  const { regionId, typeIds, ...fields } = pokemonPatchSchema.parse(req.body);
  const pokemon = await prisma.pokemon.update({
    where: { id: req.params.id },
    data: {
      ...fields,
      ...(regionId ? { region: { connect: { id: regionId } } } : {}),
      ...(typeIds ? { types: { set: typeIds.map((id) => ({ id })) } } : {}),
    },
    include: includePokemonRelations,
  });
  res.json(serializePokemon(pokemon));
});

api.get('/types', async (_req, res) => {
  const types = await prisma.pokemonType.findMany({ orderBy: { name: 'asc' } });
  res.json(types.map(serializeType));
});

api.post('/types', async (req, res) => {
  const type = await prisma.pokemonType.create({ data: typeSchema.parse(req.body) });
  res.status(201).json(serializeType(type));
});

api.patch('/types/:id', async (req, res) => {
  const type = await prisma.pokemonType.update({
    where: { id: req.params.id },
    data: typePatchSchema.parse(req.body),
  });
  res.json(serializeType(type));
});

api.get('/regions', async (_req, res) => {
  const regions = await prisma.region.findMany({ orderBy: { name: 'asc' } });
  res.json(regions.map(serializeRegion));
});

api.post('/regions', async (req, res) => {
  const region = await prisma.region.create({ data: regionSchema.parse(req.body) });
  res.status(201).json(serializeRegion(region));
});

api.patch('/regions/:id', async (req, res) => {
  const region = await prisma.region.update({
    where: { id: req.params.id },
    data: regionPatchSchema.parse(req.body),
  });
  res.json(serializeRegion(region));
});

api.use((_req, res) => {
  res.status(404).json({ error: 'API-маршрут не найден' });
});

api.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    res.status(400).json({ error: 'Проверьте заполнение полей', details: error.flatten() });
    return;
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({ error: 'Запись с таким номером или slug уже существует' });
      return;
    }
    if (error.code === 'P2025') {
      res.status(404).json({ error: 'Запись не найдена' });
      return;
    }
    if (error.code === 'P2023') {
      res.status(400).json({ error: 'Некорректный идентификатор записи' });
      return;
    }
  }
  console.error(error);
  res.status(500).json({ error: 'Сервер не смог обработать запрос' });
});
