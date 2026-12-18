import assert from 'node:assert/strict';
import test from 'node:test';

import * as zaklad from '../src/index.mjs';

test('index exportuje všechny moduly základu', () => {
  assert.equal(zaklad.SYNTHESIS_ZAKLAD_VERZE, '0.1.0');
  for (const jmeno of [
    'DESIGN',
    'KATEGORIE_RODICOVSKE_SEKCE',
    'OBRAZOVKA_UCTU_RODICE',
    'overMetadataAktualizace',
    'vytvorRegistracniManifest',
    'overSdilenyProfil',
    'jePrepinacZapnuty',
  ]) {
    assert.ok(jmeno in zaklad, jmeno);
  }
});
