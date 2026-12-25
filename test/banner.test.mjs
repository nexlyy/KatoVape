import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { repoFile } from './helpers/core-src.mjs';

const APP = repoFile('demos/vapor/app/index.html');
const LOOK = APP.slice(APP.indexOf('const LOOK = {'), APP.indexOf('const state = {'));
const art = (n) => existsSync(new URL('../data/banner/' + n + '.webp', import.meta.url));

test('у каждого слайда баннера есть картинка товара', () => {
  const ids = [...LOOK.matchAll(/^ {4}([a-z]+): \{ c:/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 5);
  assert.deepEqual(ids.filter((id) => !art(id)), []);
});

test('все предметы вокруг товара лежат в data/banner', () => {
  const names = [...LOOK.matchAll(/\['([a-z]+)', -?\d/g)].map((m) => m[1]);
  assert.ok(names.length > 10);
  assert.deepEqual([...new Set(names)].filter((n) => !art('f-' + n)), []);
});

test('тексты промо-слайда и предупреждение есть на трёх языках', () => {
  const ui = JSON.parse(repoFile('data/content.json')).ui;
  for (const k of ['bnTitle', 'bnText', 'bnBtn', 'nicWarn'])
    for (const l of ['ru', 'uk', 'pl']) assert.ok(ui[k] && ui[k][l], k + '.' + l);
});
