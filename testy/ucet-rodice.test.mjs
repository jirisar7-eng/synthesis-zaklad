import assert from 'node:assert/strict';
import test from 'node:test';

import {
  NIKDY_NESYNCHRONIZOVAT,
  OBRAZOVKA_UCTU_RODICE,
  PORADI_POLOZEK_UCTU,
  muzeObnovitPin,
  muzeSmazatCelyUcet,
  overKontraktUctu,
  popisStavuUctu,
} from '../src/ucet-rodice.mjs';

test('obrazovka se jmenuje Účet rodiče (Synthesis ID) a centrum je Control', () => {
  assert.equal(OBRAZOVKA_UCTU_RODICE.nazev.cs, 'Účet rodiče (Synthesis ID)');
  assert.equal(OBRAZOVKA_UCTU_RODICE.centrum, 'Synthesis Control');
  assert.deepEqual(overKontraktUctu(), { platny: true, chyby: [] });
});

test('pořadí položek účtu je pevné a smazání je poslední', () => {
  assert.equal(PORADI_POLOZEK_UCTU[0], 'stav-prihlaseni');
  assert.equal(PORADI_POLOZEK_UCTU.at(-1), 'smazani-uctu');
  assert.ok(PORADI_POLOZEK_UCTU.indexOf('obnova-pinu') < PORADI_POLOZEK_UCTU.indexOf('smazani-uctu'));
});

test('obnova PINu jen přes účet: přihlášení + ověřený e-mail', () => {
  assert.equal(muzeObnovitPin({ prihlasen: true, overenyEmail: true }), true);
  assert.equal(muzeObnovitPin({ prihlasen: false, overenyEmail: true }), false);
  assert.equal(muzeObnovitPin({ prihlasen: true, overenyEmail: false }), false);
  assert.equal(muzeObnovitPin(), false);
  assert.equal(OBRAZOVKA_UCTU_RODICE.obnovaPinu.lokalniObejitiPovoleno, false);
});

test('smazání maže celý účet ze všech aplikací, ne jen relaci', () => {
  assert.equal(OBRAZOVKA_UCTU_RODICE.smazaniUctu.rozsah, 'cely-ucet-vsechny-aplikace');
  assert.equal(OBRAZOVKA_UCTU_RODICE.smazaniUctu.jenRelaceStaci, false);
  assert.equal(
    muzeSmazatCelyUcet({ prihlasen: true, potvrzenoHeslem: true, psanePotvrzeni: 'SMAZAT' }),
    true,
  );
  assert.equal(
    muzeSmazatCelyUcet({ prihlasen: true, potvrzenoHeslem: false, psanePotvrzeni: 'SMAZAT' }),
    false,
  );
  assert.equal(
    muzeSmazatCelyUcet({ prihlasen: true, potvrzenoHeslem: true, psanePotvrzeni: 'ano' }),
    false,
  );
  assert.equal(muzeSmazatCelyUcet(), false);
});

test('PIN, hesla, tokeny a API klíče se nikdy nesynchronizují', () => {
  for (const klic of ['pin', 'heslo', 'token', 'apiKlic']) {
    assert.ok(NIKDY_NESYNCHRONIZOVAT.includes(klic), klic);
  }
});

test('stavy účtu mají popis CZ i SK, neznámý stav padá na chybu', () => {
  for (const stav of OBRAZOVKA_UCTU_RODICE.stavy) {
    assert.ok(popisStavuUctu(stav, 'cs').length > 0, stav);
    assert.ok(popisStavuUctu(stav, 'sk').length > 0, stav);
  }
  assert.equal(popisStavuUctu('nesmysl'), popisStavuUctu('chyba'));
});

test('porušený kontrakt účtu validace odmítne', () => {
  const poruseny = {
    ...OBRAZOVKA_UCTU_RODICE,
    obnovaPinu: { ...OBRAZOVKA_UCTU_RODICE.obnovaPinu, lokalniObejitiPovoleno: true },
  };
  assert.equal(overKontraktUctu(poruseny).platny, false);
});
