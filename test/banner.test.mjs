import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { repoFile } from './helpers/core-src.mjs';

const APP = repoFile('demos/vapor/app/index.html');
const between = (a, b) => APP.slice(APP.indexOf(a), APP.indexOf(b));
const file = (n) => existsSync(new URL('../data/banner/' + n, import.meta.url));
const ids = [...between('const LOOK = {', 'const REEL =').matchAll(/^ {4}([a-z]+): \{ c:/gm)].map((m) => m[1]);

test('у каждой категории есть картинка', () => {
  assert.ok(ids.length >= 5);
  assert.deepEqual(ids.filter((id) => !file(id + '.webp')), []);
});

test('ролик и первый кадр на месте, политика страницы пускает видео', () => {
  assert.ok(file('reel.mp4') && file('reel.webp'));
  assert.match(APP, /media-src 'self'/);
  assert.match(APP, /<video muted playsinline/);
});

test('отрезки ролика идут по порядку и ведут в известные категории', () => {
  const cuts = [...between('const REEL =', 'const SOON =').matchAll(/\[([\d.]+), '([a-z]+)'\]/g)].map((m) => [+m[1], m[2]]);
  assert.equal(cuts[0][0], 0);
  assert.ok(cuts.every((c, i) => !i || c[0] > cuts[i - 1][0]));
  assert.deepEqual([...new Set(cuts.map((c) => c[1]))].sort(), [...ids].sort());
});

test('предметы на слайде «Скоро» лежат в data/banner', () => {
  const names = [...between('const SOON =', 'const state = {').matchAll(/\['([a-z]+)', -?\d/g)].map((m) => m[1]);
  assert.ok(names.length > 2);
  assert.deepEqual(names.filter((n) => !file('f-' + n + '.webp')), []);
});

test('тексты промо-слайда и предупреждение есть на трёх языках', () => {
  const ui = JSON.parse(repoFile('data/content.json')).ui;
  for (const k of ['bnTitle', 'bnText', 'bnBtn', 'nicWarn'])
    for (const l of ['ru', 'uk', 'pl']) assert.ok(ui[k] && ui[k][l], k + '.' + l);
});
