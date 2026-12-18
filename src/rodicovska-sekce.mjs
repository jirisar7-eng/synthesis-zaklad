// Jednotná sekce „Pro rodiče" napříč projekty se Samem.
// Výchozí vzor je propracovanější Bezpečně se Samem, ostatní projekty z něj
// vycházejí zjednodušeně — stejná struktura, kategorie a ovládání, liší se jen obsah.
//
// Pravidlo PINu: za rodičovským PINem jsou jen věci, které je potřeba chránit.
// Běžné a necitlivé věci (včetně instalace aktualizací) jsou bez PINu.

export const RODICOVSKA_SEKCE_VERZE = '0.1.0';

function polozka(id, cs, sk, pinGate, extra = {}) {
  return Object.freeze({
    id,
    nazev: Object.freeze({ cs, sk }),
    pinGate,
    vyzadujePrihlaseni: false,
    ...extra,
  });
}

export const KATEGORIE_RODICOVSKE_SEKCE = Object.freeze([
  Object.freeze({
    id: 'dite-a-obsah',
    nazev: Object.freeze({ cs: 'Dítě a hry/obsah', sk: 'Dieťa a hry/obsah' }),
    polozky: Object.freeze([
      polozka('profily-deti', 'Profily dětí', 'Profily detí', false),
      // Přehled pokroku obsahuje údaje o dítěti, proto zůstává za PINem.
      polozka('prehled-pokroku', 'Přehled pokroku', 'Prehľad pokroku', true),
      polozka('obsah-a-uroven', 'Obsah a úroveň', 'Obsah a úroveň', false),
      polozka('zdroje-uciva', 'Zdroje učiva', 'Zdroje učiva', false),
    ]),
  }),
  Object.freeze({
    id: 'nastaveni',
    nazev: Object.freeze({ cs: 'Nastavení', sk: 'Nastavenia' }),
    polozky: Object.freeze([
      polozka('zvuk', 'Zvuk', 'Zvuk', false),
      polozka('vzhled', 'Vzhled', 'Vzhľad', false),
      polozka('jazyk', 'Jazyk (CZ/SK)', 'Jazyk (CZ/SK)', false),
      polozka('klidny-rezim', 'Klidný režim', 'Pokojný režim', false),
      polozka('napoveda', 'Nápověda', 'Pomoc', false),
    ]),
  }),
  Object.freeze({
    id: 'ucet-a-propojeni',
    nazev: Object.freeze({ cs: 'Účet a propojení', sk: 'Účet a prepojenie' }),
    polozky: Object.freeze([
      // Přihlášení musí být viditelné bez PINu, jinak se rodič k účtu nedostane.
      polozka('ucet-rodice', 'Účet rodiče (Synthesis ID)', 'Účet rodiča (Synthesis ID)', false),
      polozka('propojene-aplikace', 'Propojené aplikace', 'Prepojené aplikácie', false, {
        vyzadujePrihlaseni: true,
      }),
      polozka('synchronizace', 'Synchronizace', 'Synchronizácia', true, {
        vyzadujePrihlaseni: true,
      }),
    ]),
  }),
  Object.freeze({
    id: 'zabezpeceni-a-data',
    nazev: Object.freeze({ cs: 'Zabezpečení a data', sk: 'Zabezpečenie a údaje' }),
    polozky: Object.freeze([
      polozka('rodicovsky-pin', 'Rodičovský PIN', 'Rodičovský PIN', true),
      // Obnova PINu jen přes Účet rodiče — proto bez PINu, ale s přihlášením.
      polozka('obnova-pinu', 'Obnova PINu přes účet', 'Obnova PINu cez účet', false, {
        vyzadujePrihlaseni: true,
      }),
      polozka('soukromi', 'Soukromí', 'Súkromie', false),
      polozka('export-dat', 'Export dat', 'Export údajov', true),
      polozka('smazani-dat', 'Smazání dat', 'Vymazanie údajov', true),
      polozka('citlive-prepinace', 'Citlivé přepínače', 'Citlivé prepínače', true),
    ]),
  }),
  Object.freeze({
    id: 'aplikace',
    nazev: Object.freeze({ cs: 'Aplikace', sk: 'Aplikácia' }),
    polozky: Object.freeze([
      // Instalace aktualizace je bez PINu (rozhodnutí Jiřího 18. 12. 2026).
      polozka('aktualizace', 'Aktualizace aplikace', 'Aktualizácia aplikácie', false),
      polozka('verze-a-o-aplikaci', 'Verze a o aplikaci', 'Verzia a o aplikácii', false),
      polozka('podpora-a-zpetna-vazba', 'Podpora a zpětná vazba', 'Podpora a spätná väzba', false),
    ]),
  }),
]);

export const PORADI_KATEGORII = Object.freeze(KATEGORIE_RODICOVSKE_SEKCE.map((k) => k.id));

export function polozkaPodleId(id) {
  for (const kategorie of KATEGORIE_RODICOVSKE_SEKCE) {
    const nalezena = kategorie.polozky.find((p) => p.id === id);
    if (nalezena) return nalezena;
  }
  return null;
}

/** Neznámá položka se chová fail-closed: vyžaduje PIN. */
export function vyzadujePin(id) {
  const p = polozkaPodleId(id);
  return p === null ? true : p.pinGate === true;
}

/**
 * Ověří strukturu rodičovské sekce konkrétního projektu proti jednotnému vzoru.
 * Projekt smí položky vynechat (zjednodušení), nesmí ale měnit pořadí kategorií,
 * názvy kategorií ani pinGate u položek, které přebírá.
 */
export function overRodicovskouSekci(kategorie = KATEGORIE_RODICOVSKE_SEKCE) {
  const chyby = [];
  if (!Array.isArray(kategorie)) {
    return { platna: false, chyby: ['kategorie musí být pole'] };
  }
  const ids = kategorie.map((k) => k?.id);
  if (JSON.stringify(ids) !== JSON.stringify([...PORADI_KATEGORII])) {
    chyby.push(`kategorie musí být přesně v pořadí: ${PORADI_KATEGORII.join(', ')}`);
  }
  const videna = new Set();
  for (const k of kategorie) {
    if (!k?.nazev?.cs || !k?.nazev?.sk) chyby.push(`kategorie ${k?.id ?? '?'}: chybí název CZ nebo SK`);
    for (const p of k?.polozky ?? []) {
      if (videna.has(p.id)) chyby.push(`duplicitní položka: ${p.id}`);
      videna.add(p.id);
      if (typeof p.pinGate !== 'boolean') chyby.push(`položka ${p.id}: pinGate musí být boolean`);
      if (!p?.nazev?.cs || !p?.nazev?.sk) chyby.push(`položka ${p.id}: chybí název CZ nebo SK`);
      const vzor = polozkaPodleId(p.id);
      if (vzor && vzor.pinGate !== p.pinGate) {
        chyby.push(`položka ${p.id}: pinGate se liší od jednotného vzoru (${vzor.pinGate})`);
      }
    }
  }
  const aktualizace = kategorie
    .flatMap((k) => k?.polozky ?? [])
    .find((p) => p.id === 'aktualizace');
  if (aktualizace && aktualizace.pinGate !== false) {
    chyby.push('aktualizace musí být bez PINu (pinGate: false)');
  }
  return { platna: chyby.length === 0, chyby };
}
