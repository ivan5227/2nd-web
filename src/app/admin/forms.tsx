'use client';

import type { FormEvent } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import type { PokemonDTO, PokemonTypeDTO, RegionDTO } from '@/lib/types';

type SaveHandler = (payload: Record<string, unknown>, id?: string) => Promise<void>;

type CommonProps = { saving: boolean; onSave: SaveHandler };

function SubmitButton({ saving }: { saving: boolean }) {
  return (
    <button className="button button-primary submit-button" type="submit" disabled={saving}>
      {saving ? <LoaderCircle className="spin" size={19} /> : <Save size={19} />}
      {saving ? 'Сохранение…' : 'Сохранить'}
    </button>
  );
}

export function PokemonForm({ pokemon, regions, types, saving, onSave }: CommonProps & { pokemon?: PokemonDTO; regions: RegionDTO[]; types: PokemonTypeDTO[] }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void onSave({
      number: Number(form.get('number')),
      name: form.get('name'),
      slug: form.get('slug'),
      description: form.get('description'),
      height: Number(form.get('height')),
      weight: Number(form.get('weight')),
      imageUrl: form.get('imageUrl'),
      regionId: form.get('regionId'),
      typeIds: form.getAll('typeIds'),
    }, pokemon?.id);
  }

  return (
    <form className="editor-form" onSubmit={submit}>
      <div className="form-grid two-columns">
        <label>Имя<input name="name" defaultValue={pokemon?.name} required minLength={2} maxLength={80} placeholder="Например, Мяут" /></label>
        <label>Номер<input name="number" type="number" defaultValue={pokemon?.number} required min={1} max={10000} placeholder="52" /></label>
      </div>
      <label>Адрес латиницей<input name="slug" defaultValue={pokemon?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="meowth" /><small>Латинские буквы, цифры и дефисы. Используется в URL.</small></label>
      <label>Описание<textarea name="description" defaultValue={pokemon?.description} required minLength={10} maxLength={1200} rows={4} placeholder="Коротко опиши покемона" /></label>
      <div className="form-grid two-columns">
        <label>Рост, м<input name="height" type="number" step="0.1" defaultValue={pokemon?.height} required min={0.1} placeholder="0.4" /></label>
        <label>Вес, кг<input name="weight" type="number" step="0.1" defaultValue={pokemon?.weight} required min={0.1} placeholder="4.2" /></label>
      </div>
      <label>URL изображения<input name="imageUrl" type="url" defaultValue={pokemon?.imageUrl} required placeholder="https://…/52.png" /></label>
      <label>Регион<select name="regionId" defaultValue={pokemon?.regionId ?? regions[0]?.id} required>{regions.map((region) => <option value={region.id} key={region.id}>{region.name}</option>)}</select></label>
      <fieldset className="checkbox-fieldset">
        <legend>Типы покемона</legend>
        <div className="checkbox-grid">
          {types.map((type) => (
            <label className="checkbox-label" key={type.id}>
              <input type="checkbox" name="typeIds" value={type.id} defaultChecked={pokemon?.typeIds.includes(type.id)} />
              <span className="type-swatch" style={{ backgroundColor: type.color }} />{type.name}
            </label>
          ))}
        </div>
        <small>Выберите от одного до пяти типов.</small>
      </fieldset>
      <SubmitButton saving={saving} />
    </form>
  );
}

export function TypeForm({ type, saving, onSave }: CommonProps & { type?: PokemonTypeDTO }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void onSave({ name: form.get('name'), slug: form.get('slug'), color: form.get('color'), description: form.get('description') }, type?.id);
  }
  return (
    <form className="editor-form" onSubmit={submit}>
      <div className="form-grid two-columns">
        <label>Название<input name="name" defaultValue={type?.name} required minLength={2} maxLength={60} placeholder="Ледяной" /></label>
        <label>Цвет<input className="color-input" name="color" type="color" defaultValue={type?.color ?? '#4f7f89'} required /></label>
      </div>
      <label>Адрес латиницей<input name="slug" defaultValue={type?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="ice" /></label>
      <label>Описание<textarea name="description" defaultValue={type?.description} required minLength={10} maxLength={500} rows={5} placeholder="Чем отличается этот тип" /></label>
      <SubmitButton saving={saving} />
    </form>
  );
}

export function RegionForm({ region, saving, onSave }: CommonProps & { region?: RegionDTO }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void onSave({ name: form.get('name'), slug: form.get('slug'), description: form.get('description') }, region?.id);
  }
  return (
    <form className="editor-form" onSubmit={submit}>
      <label>Название<input name="name" defaultValue={region?.name} required minLength={2} maxLength={60} placeholder="Хоэнн" /></label>
      <label>Адрес латиницей<input name="slug" defaultValue={region?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="hoenn" /><small>Латинские буквы, цифры и дефисы.</small></label>
      <label>Описание<textarea name="description" defaultValue={region?.description} required minLength={10} maxLength={500} rows={6} placeholder="Природа, города и особенности региона" /></label>
      <SubmitButton saving={saving} />
    </form>
  );
}
