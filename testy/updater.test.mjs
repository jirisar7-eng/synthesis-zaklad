import assert from 'node:assert/strict';
import test from 'node:test';

import {
  INSTALACE_AKTUALIZACE_BEZ_PINU,
  VYSVETLENI_PLAY_PROTECT,
  dalsiStavAktualizace,
  jeNovejsiVerze,
  jePlatneWaveId,
  jePlatnySha256,
  overMetadataAktualizace,
  porovnejVerze,
} from '../src/updater.mjs';

const PLATNA = {
  aplikaceId: 'cteni-se-samem',
  verze: '0.2.0',
  waveId: 'SYN-VLNA-2026-12-01',
  sha256: 'A'.repeat(64),
  url: 'https://soubory.example.cz/cteni-0.2.0.apk',
  velikostBajtu: 123456,
  poznamky: { cs: 'Nové mise.', sk: 'Nové misie.' },
};

test('platná metadata projdou a sha256 se normalizuje na malá písmena', () => {
  const vysledek = overMetadataAktualizace(PLATNA);
  assert.equal(vysledek.platna, true);
  assert.equal(vysledek.metadata.sha256, 'a'.repeat(64));
  assert.equal(vysledek.metadata.instalaceBezPinu, true);
  assert.equal(INSTALACE_AKTUALIZACE_BEZ_PINU, true);
});

test('waveId musí mít tvar SYN-VLNA-RRRR-MM-NN', () => {
  assert.equal(jePlatneWaveId('SYN-VLNA-2026-12-01'), true);
  assert.equal(jePlatneWaveId('vlna-1'), false);
  assert.equal(jePlatneWaveId(undefined), false);
  assert.equal(overMetadataAktualizace({ ...PLATNA, waveId: 'SYN-VLNA-1' }).platna, false);
});

test('sha256 musí být 64 hex znaků', () => {
  assert.equal(jePlatnySha256('0123456789abcdef'.repeat(4)), true);
  assert.equal(jePlatnySha256('abc'), false);
  assert.equal(jePlatnySha256('g'.repeat(64)), false);
  assert.equal(overMetadataAktualizace({ ...PLATNA, sha256: 'xyz' }).platna, false);
});

test('metadata odmítají http, přihlašovací údaje v URL a chybějící SK poznámky', () => {
  assert.equal(overMetadataAktualizace({ ...PLATNA, url: 'http://example.cz/a.apk' }).platna, false);
  assert.equal(
    overMetadataAktualizace({ ...PLATNA, url: 'https://user:pass@example.cz/a.apk' }).platna,
    false,
  );
  assert.equal(overMetadataAktualizace({ ...PLATNA, poznamky: { cs: 'Jen česky.' } }).platna, false);
  assert.equal(overMetadataAktualizace(null).platna, false);
});

test('porovnání verzí', () => {
  assert.equal(porovnejVerze('1.20.10', '1.20.9'), 1);
  assert.equal(porovnejVerze('0.1.0', '0.1.0'), 0);
  assert.equal(jeNovejsiVerze('0.2.0', '0.1.9'), true);
  assert.equal(jeNovejsiVerze('nesmysl', '0.1.0'), false);
});

test('instalace jde jen po ověření SHA, nesouhlas končí odmítnutím', () => {
  let stav = 'neznama';
  stav = dalsiStavAktualizace(stav, 'zacit-kontrolu');
  stav = dalsiStavAktualizace(stav, 'nova-dostupna');
  // Z dostupné aktualizace nelze skočit rovnou do instalace.
  assert.equal(dalsiStavAktualizace(stav, 'zacit-instalaci'), 'dostupna');
  stav = dalsiStavAktualizace(stav, 'zacit-stahovani');
  stav = dalsiStavAktualizace(stav, 'stazeno');
  assert.equal(stav, 'overovani-sha256');
  assert.equal(dalsiStavAktualizace(stav, 'sha-nesouhlasi'), 'odmitnuta-sha');
  stav = dalsiStavAktualizace(stav, 'sha-souhlasi');
  assert.equal(stav, 'pripravena-k-instalaci');
  stav = dalsiStavAktualizace(stav, 'zacit-instalaci');
  assert.equal(dalsiStavAktualizace(stav, 'nainstalovano'), 'hotovo');
});

test('vysvětlení Play Protect existuje CZ i SK a radí nevypínat natrvalo', () => {
  assert.match(VYSVETLENI_PLAY_PROTECT.cs, /Play Protect/);
  assert.match(VYSVETLENI_PLAY_PROTECT.cs, /nevypínejte natrvalo/);
  assert.match(VYSVETLENI_PLAY_PROTECT.sk, /Play Protect/);
  assert.match(VYSVETLENI_PLAY_PROTECT.sk, /nevypínajte natrvalo/);
});
