import assert from 'node:assert/strict';
import test from 'node:test';

import { overSdilenyProfil } from '../src/profily.mjs';

const PLATNY = {
  id: 'profil-1',
  prezdivka: 'Kuba',
  vekovaKategorie: '1-stupen',
  rokNarozeni: 2017,
  avatarId: 'sam-usmev',
  jazyk: 'cs',
  nastaveni: { zvuk: true, vzhled: 'svetly', klidnyRezim: true },
};

test('platný sdílený profil projde, rok narození je volitelný', () => {
  assert.deepEqual(overSdilenyProfil(PLATNY, { letos: 2026 }), { platny: true, chyby: [] });
  const { rokNarozeni, ...bezRoku } = PLATNY;
  assert.equal(overSdilenyProfil(bezRoku, { letos: 2026 }).platny, true);
});

test('profil odmítá adresu a krizové údaje (patří jen do Bezpečně se Samem)', () => {
  for (const zakazany of [
    { adresa: 'Hlavní 1' },
    { ulice: 'Hlavní' },
    { nouzovyKontakt: '606000000' },
    { krizoveUdaje: {} },
    { nastaveni: { ...PLATNY.nastaveni, adresa: 'Hlavní 1' } },
  ]) {
    const vysledek = overSdilenyProfil({ ...PLATNY, ...zakazany }, { letos: 2026 });
    assert.equal(vysledek.platny, false, JSON.stringify(zakazany));
  }
});

test('profil odmítá PIN, hesla, tokeny a API klíče v libovolném zápisu', () => {
  for (const zakazany of [
    { pin: '1234' },
    { rodicovskyPin: '1234' },
    { heslo: 'tajne' },
    { password: 'tajne' },
    { token: 'abc' },
    { sessionToken: 'abc' },
    { apiKlic: 'abc' },
    { 'api-klíč': 'abc' },
    { API_KEY: 'abc' },
  ]) {
    const vysledek = overSdilenyProfil({ ...PLATNY, ...zakazany }, { letos: 2026 });
    assert.equal(vysledek.platny, false, JSON.stringify(zakazany));
    assert.ok(vysledek.chyby.some((c) => c.includes('zakázaný')), JSON.stringify(zakazany));
  }
});

test('profil odmítá přesné datum narození, přijímá jen rok', () => {
  assert.equal(
    overSdilenyProfil({ ...PLATNY, datumNarozeni: '2017-12-30' }, { letos: 2026 }).platny,
    false,
  );
  assert.equal(
    overSdilenyProfil({ ...PLATNY, rokNarozeni: '2017-12-30' }, { letos: 2026 }).platny,
    false,
  );
  assert.equal(overSdilenyProfil({ ...PLATNY, rokNarozeni: 2030 }, { letos: 2026 }).platny, false);
  assert.equal(overSdilenyProfil({ ...PLATNY, rokNarozeni: 2017 }, { letos: 2026 }).platny, true);
});

test('profil odmítá neznámé klíče a neplatné hodnoty', () => {
  assert.equal(overSdilenyProfil({ ...PLATNY, poznamka: 'x' }, { letos: 2026 }).platny, false);
  assert.equal(overSdilenyProfil({ ...PLATNY, prezdivka: '  ' }, { letos: 2026 }).platny, false);
  assert.equal(
    overSdilenyProfil({ ...PLATNY, vekovaKategorie: 'batole' }, { letos: 2026 }).platny,
    false,
  );
  assert.equal(overSdilenyProfil({ ...PLATNY, jazyk: 'de' }, { letos: 2026 }).platny, false);
  assert.equal(overSdilenyProfil(null).platny, false);
});
