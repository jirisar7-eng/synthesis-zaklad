import assert from 'node:assert/strict';
import test from 'node:test';

import { overRegistracniManifest, vytvorRegistracniManifest } from '../src/control.mjs';
import {
  DEFINICE_PREPINACU,
  jePrepinacZapnuty,
  vychoziHodnotyPrepinacu,
  vyhodnotPrepinace,
} from '../src/prepinace.mjs';

function novyManifest() {
  return vytvorRegistracniManifest({
    id: 'cteni-se-samem',
    nazev: { cs: 'Čtení se Samem', sk: 'Čítanie so Samom' },
    popis: { cs: 'Čtení hrou.', sk: 'Čítanie hrou.' },
  });
}

test('nový projekt je prepared, skrytá karta, všechny přepínače vypnuté', () => {
  const manifest = novyManifest();
  assert.equal(manifest.stav, 'prepared');
  assert.equal(manifest.karta.viditelnost, 'hidden');
  assert.equal(manifest.karta.verejneViditelna, false);
  for (const def of DEFINICE_PREPINACU) {
    assert.equal(manifest.prepinace[def.id], false, def.id);
    assert.equal(def.vychozi, false, def.id);
  }
  assert.deepEqual(overRegistracniManifest(manifest), { platny: true, chyby: [] });
});

test('manifest nese ekosystém: Control, Synthesis ID, CZ+SK, neověřený obsah', () => {
  const manifest = novyManifest();
  assert.equal(manifest.ekosystem.centrumUctuAInformaci, 'Synthesis Control');
  assert.equal(manifest.ekosystem.ucetRodice, 'Synthesis ID');
  assert.deepEqual([...manifest.ekosystem.jazyky], ['cs', 'sk']);
  assert.equal(manifest.obsah.odborneOveren, false);
  assert.match(manifest.obsah.oznaceni.cs, /není odborně ověřený/);
});

test('prepared projekt nesmí být viditelný ani mít zapnutý přepínač', () => {
  const viditelny = { ...novyManifest(), karta: { viditelnost: 'verejna', verejneViditelna: true } };
  assert.equal(overRegistracniManifest(viditelny).platny, false);

  const zapnuty = { ...novyManifest(), prepinace: { ...vychoziHodnotyPrepinacu(), updater: true } };
  const vysledek = overRegistracniManifest(zapnuty);
  assert.equal(vysledek.platny, false);
  assert.ok(vysledek.chyby.some((c) => c.includes('updater')));
});

test('manifest bez SK názvu nebo s neplatným id neprojde', () => {
  const bezSk = vytvorRegistracniManifest({
    id: 'Špatné ID',
    nazev: { cs: 'Jen česky' },
    popis: { cs: 'Popis.', sk: 'Popis.' },
  });
  assert.equal(overRegistracniManifest(bezSk).platny, false);
});

test('přepínače jsou fail-closed: chybějící, cizí typ i neznámý = vypnuto', () => {
  assert.equal(jePrepinacZapnuty('updater'), false);
  assert.equal(jePrepinacZapnuty('updater', {}), false);
  assert.equal(jePrepinacZapnuty('updater', { updater: 'true' }), false);
  assert.equal(jePrepinacZapnuty('updater', { updater: 1 }), false);
  assert.equal(jePrepinacZapnuty('updater', null), false);
  assert.equal(jePrepinacZapnuty('neznamy-prepinac', { 'neznamy-prepinac': true }), false);
  assert.equal(jePrepinacZapnuty('updater', { updater: true }), true);
});

test('citlivý přepínač potřebuje navíc schvalovací záznam', () => {
  assert.equal(jePrepinacZapnuty('volny-ai-hovor', { 'volny-ai-hovor': true }), false);
  assert.equal(
    jePrepinacZapnuty(
      'volny-ai-hovor',
      { 'volny-ai-hovor': true },
      { schvaleni: { 'volny-ai-hovor': true } },
    ),
    true,
  );
});

test('vyhodnocení všech přepínačů bez hodnot je samé false', () => {
  const hodnoty = vyhodnotPrepinace();
  assert.ok(Object.values(hodnoty).every((v) => v === false));
  assert.equal(Object.keys(hodnoty).length, DEFINICE_PREPINACU.length);
});
