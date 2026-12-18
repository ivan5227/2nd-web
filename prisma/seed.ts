import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const artwork = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const regions = [
  { name: 'Канто', slug: 'kanto', description: 'Регион первых путешествий: здесь начинается знакомство с миром покемонов.' },
  { name: 'Джото', slug: 'johto', description: 'Регион древних башен, народных преданий и бережно хранимых традиций.' },
  { name: 'Синно', slug: 'sinnoh', description: 'Северный регион с горами, озёрами и мифами о происхождении мира.' },
];

const types = [
  { name: 'Электрический', slug: 'electric', color: '#D69A00', description: 'Накапливает электрическую энергию и использует её для быстрых атак.' },
  { name: 'Огненный', slug: 'fire', color: '#C84B31', description: 'Управляет пламенем, жаром и силой вулканической стихии.' },
  { name: 'Водный', slug: 'water', color: '#277DA1', description: 'Чувствует себя уверенно в воде и управляет потоками и волнами.' },
  { name: 'Травяной', slug: 'grass', color: '#3D7A46', description: 'Использует энергию растений, солнечного света и живой природы.' },
  { name: 'Ядовитый', slug: 'poison', color: '#845A9D', description: 'Применяет токсины и едкие вещества для защиты и атаки.' },
  { name: 'Призрачный', slug: 'ghost', color: '#56518C', description: 'Связан с потусторонним миром, иллюзиями и загадочными явлениями.' },
  { name: 'Обычный', slug: 'normal', color: '#6D6A62', description: 'Не относится к особой стихии, но часто отличается разнообразными способностями.' },
];

const pokemons = [
  { number: 1, slug: 'bulbasaur', name: 'Бульбазавр', region: 'kanto', types: ['grass', 'poison'], height: 0.7, weight: 6.9, description: 'С рождения носит на спине семя. Оно растёт вместе с ним, получая питательные вещества от солнечного света.' },
  { number: 4, slug: 'charmander', name: 'Чармандер', region: 'kanto', types: ['fire'], height: 0.6, weight: 8.5, description: 'Пламя на кончике хвоста показывает его самочувствие. Если покемон здоров, огонь горит ярко и ровно.' },
  { number: 7, slug: 'squirtle', name: 'Сквиртл', region: 'kanto', types: ['water'], height: 0.5, weight: 9, description: 'Прячется в прочном панцире и наносит ответные удары мощными струями воды.' },
  { number: 25, slug: 'pikachu', name: 'Пикачу', region: 'kanto', types: ['electric'], height: 0.4, weight: 6, description: 'Накапливает электричество в мешочках на щеках. В лесу группы Пикачу строят гнёзда рядом с другими сородичами.' },
  { number: 94, slug: 'gengar', name: 'Генгар', region: 'kanto', types: ['ghost', 'poison'], height: 1.5, weight: 40.5, description: 'Прячется в тени и копирует движения человека. Рядом с ним внезапно становится заметно холоднее.' },
  { number: 133, slug: 'eevee', name: 'Иви', region: 'kanto', types: ['normal'], height: 0.3, weight: 6.5, description: 'Обладает нестабильным генетическим кодом, поэтому способен изменяться под воздействием разных условий.' },
  { number: 132, slug: 'ditto', name: 'Дитто', region: 'kanto', types: ['normal'], height: 0.3, weight: 4, description: 'Перестраивает клетки своего тела и принимает облик другого существа или предмета.' },
  { number: 143, slug: 'snorlax', name: 'Снорлакс', region: 'kanto', types: ['normal'], height: 2.1, weight: 460, description: 'Большую часть дня спит, а просыпается ради еды. После сытного обеда снова сладко засыпает.' },
];

async function main() {
  const regionMap = new Map<string, string>();
  const typeMap = new Map<string, string>();

  for (const region of regions) {
    const record = await prisma.region.upsert({
      where: { slug: region.slug },
      update: region,
      create: region,
    });
    regionMap.set(region.slug, record.id);
  }

  for (const type of types) {
    const record = await prisma.pokemonType.upsert({
      where: { slug: type.slug },
      update: type,
      create: type,
    });
    typeMap.set(type.slug, record.id);
  }

  for (const pokemon of pokemons) {
    const fields = {
      number: pokemon.number,
      slug: pokemon.slug,
      name: pokemon.name,
      description: pokemon.description,
      height: pokemon.height,
      weight: pokemon.weight,
      imageUrl: artwork(pokemon.number),
    };
    const regionId = regionMap.get(pokemon.region)!;
    const typeIds = pokemon.types.map((slug) => typeMap.get(slug)!);

    await prisma.pokemon.upsert({
      where: { slug: pokemon.slug },
      update: {
        ...fields,
        region: { connect: { id: regionId } },
        types: { set: typeIds.map((id) => ({ id })) },
      },
      create: {
        ...fields,
        region: { connect: { id: regionId } },
        types: { connect: typeIds.map((id) => ({ id })) },
      },
    });
  }

  console.log(`Готово: ${pokemons.length} покемонов, ${types.length} типов, ${regions.length} региона.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
