import assert from 'node:assert/strict';
import test from 'node:test';

import {
  KATEGORIE_RODICOVSKE_SEKCE,
  PORADI_KATEGORII,
  overRodicovskouSekci,
  polozkaPodleId,
  vyzadujePin,
} from '../src/rodicovska-sekce.mjs';
import { DESIGN, oznaceniNeoverenehoObsahu } from '../src/design.mjs';

test('rodičovská sekce má přesně 5 kategorií v jednotném pořadí', () => {
  assert.deepEqual([...PORADI_KATEGORII], [
    'dite-a-obsah',
    'nastaveni',
    'ucet-a-propojeni',
    'zabezpeceni-a-data',
    'aplikace',
  ]);
  assert.deepEqual(
    KATEGORIE_RODICOVSKE_SEKCE.map((k) => k.nazev.cs),
    ['Dítě a hry/obsah', 'Nastavení', 'Účet a propojení', 'Zabezpečení a data', 'Aplikace'],
  );
});

test('každá položka má pinGate boolean a název CZ i SK', () => {
  for (const kategorie of KATEGORIE_RODICOVSKE_SEKCE) {
    assert.ok(kategorie.nazev.cs && kategorie.nazev.sk);
    for (const polozka of kategorie.polozky) {
      assert.equal(typeof polozka.pinGate, 'boolean', polozka.id);
      assert.ok(polozka.nazev.cs && polozka.nazev.sk, polozka.id);
    }
  }
});

test('aktualizace a běžné věci jsou bez PINu, chráněné věci za PINem', () => {
  assert.equal(vyzadujePin('aktualizace'), false);
  assert.equal(vyzadujePin('zvuk'), false);
  assert.equal(vyzadujePin('vzhled'), false);
  assert.equal(vyzadujePin('napoveda'), false);
  assert.equal(vyzadujePin('soukromi'), false);
  assert.equal(vyzadujePin('ucet-rodice'), false);
  assert.equal(vyzadujePin('prehled-pokroku'), true);
  assert.equal(vyzadujePin('export-dat'), true);
  assert.equal(vyzadujePin('smazani-dat'), true);
  assert.equal(vyzadujePin('citlive-prepinace'), true);
});

test('neznámá položka vyžaduje PIN (fail-closed)', () => {
  assert.equal(vyzadujePin('neexistuje'), true);
  assert.equal(polozkaPodleId('neexistuje'), null);
});

test('jednotný vzor projde vlastní validací, změna pinGate neprojde', () => {
  assert.deepEqual(overRodicovskouSekci(), { platna: true, chyby: [] });

  const porusena = KATEGORIE_RODICOVSKE_SEKCE.map((k) => ({
    ...k,
    polozky: k.polozky.map((p) => (p.id === 'aktualizace' ? { ...p, pinGate: true } : p)),
  }));
  const vysledek = overRodicovskouSekci(porusena);
  assert.equal(vysledek.platna, false);
  assert.ok(vysledek.chyby.some((c) => c.includes('aktualizace')));
});

test('design je klidný: min. text dítěte 17 px, bez blikání, max. 3 odpovědi', () => {
  assert.ok(DESIGN.typografie.ditePx >= 17);
  assert.ok(DESIGN.typografie.vedlejsiPx >= 15);
  assert.ok(DESIGN.tvary.minDotykPx >= 48);
  assert.equal(DESIGN.pohyb.blikaniPovoleno, false);
  assert.equal(DESIGN.pohyb.casoveLimityVDetskemTreninku, false);
  assert.equal(DESIGN.pohyb.maxOdpovediNajednou, 3);
  assert.deepEqual([...DESIGN.jazyky], ['cs', 'sk']);
});

test('neověřený obsah má pravdivé označení CZ i SK', () => {
  assert.match(oznaceniNeoverenehoObsahu('cs'), /není odborně ověřený/);
  assert.match(oznaceniNeoverenehoObsahu('sk'), /nie je odborne overený/);
});
