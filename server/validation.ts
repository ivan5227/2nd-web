import { z } from 'zod';

const slug = z
  .string()
  .trim()
  .min(2, 'Slug должен содержать хотя бы 2 символа')
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Только латинские буквы, цифры и дефисы');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Некорректный идентификатор');

export const regionSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug,
  description: z.string().trim().min(10).max(500),
});

export const typeSchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug,
  color: z.string().regex(/^#[0-9a-f]{6}$/i, 'Укажите цвет в формате #RRGGBB'),
  description: z.string().trim().min(10).max(500),
});

export const pokemonSchema = z.object({
  number: z.coerce.number().int().min(1).max(10000),
  name: z.string().trim().min(2).max(80),
  slug,
  description: z.string().trim().min(10).max(1200),
  height: z.coerce.number().positive().max(1000),
  weight: z.coerce.number().positive().max(100000),
  imageUrl: z.string().trim().url().max(1000),
  regionId: objectId,
  typeIds: z.array(objectId).min(1, 'Выберите хотя бы один тип').max(5),
});

export const regionPatchSchema = regionSchema.partial().refine(hasChanges);
export const typePatchSchema = typeSchema.partial().refine(hasChanges);
export const pokemonPatchSchema = pokemonSchema.partial().refine(hasChanges);

function hasChanges(value: object) {
  return Object.keys(value).length > 0;
}
