// Kontrakt obrazovky „Účet rodiče (Synthesis ID)".
// Jeden účet, stejná obrazovka a stejné ovládání ve všech aplikacích Synthesis.
// Centrum účtů a informací je Synthesis Control; aplikace účet jen zobrazují
// a používají, nezakládají vlastní paralelní účty.
//
// PIN, hesla, tokeny a API klíče se nikdy nesynchronizují mezi zařízeními
// ani aplikacemi. Adresa a krizové údaje patří jen do Bezpečně se Samem.

export const UCET_RODICE_VERZE = '0.1.0';

export const NIKDY_NESYNCHRONIZOVAT = Object.freeze([
  'pin',
  'heslo',
  'token',
  'session',
  'apiKlic',
]);

export const STAVY_UCTU = Object.freeze([
  'neprihlasen',
  'prihlasovani',
  'ceka-na-overeni-emailu',
  'prihlasen',
  'offline',
  'chyba',
]);

export const POPISY_STAVU_UCTU = Object.freeze({
  neprihlasen: Object.freeze({
    cs: 'Nejste přihlášení. Aplikace funguje i bez účtu, data zůstávají v zařízení.',
    sk: 'Nie ste prihlásení. Aplikácia funguje aj bez účtu, údaje zostávajú v zariadení.',
  }),
  prihlasovani: Object.freeze({ cs: 'Přihlašování…', sk: 'Prihlasovanie…' }),
  'ceka-na-overeni-emailu': Object.freeze({
    cs: 'Čeká se na ověření e-mailu.',
    sk: 'Čaká sa na overenie e-mailu.',
  }),
  prihlasen: Object.freeze({ cs: 'Přihlášeno.', sk: 'Prihlásené.' }),
  offline: Object.freeze({
    cs: 'Bez připojení. Účet se ověří po obnovení připojení.',
    sk: 'Bez pripojenia. Účet sa overí po obnovení pripojenia.',
  }),
  chyba: Object.freeze({
    cs: 'Účet se nepodařilo ověřit. Zkuste to prosím znovu.',
    sk: 'Účet sa nepodarilo overiť. Skúste to prosím znova.',
  }),
});

function radek(id, cs, sk, extra = {}) {
  return Object.freeze({
    id,
    nazev: Object.freeze({ cs, sk }),
    pinGate: false,
    vyzadujePrihlaseni: false,
    ...extra,
  });
}

// Pořadí položek na obrazovce je součástí kontraktu — stejné ve všech aplikacích.
export const OBRAZOVKA_UCTU_RODICE = Object.freeze({
  verze: UCET_RODICE_VERZE,
  nazev: Object.freeze({
    cs: 'Účet rodiče (Synthesis ID)',
    sk: 'Účet rodiča (Synthesis ID)',
  }),
  centrum: 'Synthesis Control',
  polozky: Object.freeze([
    radek('stav-prihlaseni', 'Stav přihlášení', 'Stav prihlásenia'),
    radek('email', 'E-mail účtu', 'E-mail účtu', { vyzadujePrihlaseni: true }),
    radek('profily-deti', 'Profily dětí', 'Profily detí', { vyzadujePrihlaseni: true }),
    radek('propojene-aplikace', 'Propojené aplikace', 'Prepojené aplikácie', {
      vyzadujePrihlaseni: true,
    }),
    radek('synchronizace', 'Synchronizace', 'Synchronizácia', {
      pinGate: true,
      vyzadujePrihlaseni: true,
    }),
    // Obnova PINu jen přes účet: bez PINu (ten rodič zapomněl), ale jen přihlášený.
    radek('obnova-pinu', 'Obnova rodičovského PINu', 'Obnova rodičovského PINu', {
      vyzadujePrihlaseni: true,
    }),
    radek('export-dat', 'Export dat účtu', 'Export údajov účtu', {
      pinGate: true,
      vyzadujePrihlaseni: true,
    }),
    radek('odhlaseni', 'Odhlášení', 'Odhlásenie', { vyzadujePrihlaseni: true }),
    // Smazání maže celý účet ze všech aplikací, ne jen relaci v této aplikaci.
    radek('smazani-uctu', 'Smazání celého účtu', 'Vymazanie celého účtu', {
      pinGate: true,
      vyzadujePrihlaseni: true,
    }),
  ]),
  stavy: STAVY_UCTU,
  obnovaPinu: Object.freeze({
    cesta: 'jen-pres-ucet-rodice',
    // Lokální obejití (např. podržení tlačítka) je zakázané.
    lokalniObejitiPovoleno: false,
    vyzadujePrihlaseni: true,
    vyzadujeOverenyEmail: true,
  }),
  smazaniUctu: Object.freeze({
    rozsah: 'cely-ucet-vsechny-aplikace',
    // Smazání jen relace / odhlášení není smazání účtu a nesmí se tak tvářit.
    jenRelaceStaci: false,
    nevratne: true,
    vyzadujePotvrzeniHeslem: true,
    vyzadujePsanePotvrzeni: true,
  }),
});

export const PORADI_POLOZEK_UCTU = Object.freeze(
  OBRAZOVKA_UCTU_RODICE.polozky.map((p) => p.id),
);

export function popisStavuUctu(stav, jazyk = 'cs') {
  const popis = POPISY_STAVU_UCTU[stav];
  if (!popis) return POPISY_STAVU_UCTU.chyba[jazyk] ?? POPISY_STAVU_UCTU.chyba.cs;
  return popis[jazyk] ?? popis.cs;
}

/** PIN smí obnovit jen přihlášený rodič s ověřeným e-mailem, přes účet. */
export function muzeObnovitPin({ prihlasen = false, overenyEmail = false } = {}) {
  return prihlasen === true && overenyEmail === true;
}

/**
 * Smazání celého účtu smí proběhnout jen přihlášenému rodiči po potvrzení
 * heslem a psaném potvrzení. Vše ostatní fail-closed odmítá.
 */
export function muzeSmazatCelyUcet({
  prihlasen = false,
  potvrzenoHeslem = false,
  psanePotvrzeni = '',
} = {}) {
  return (
    prihlasen === true &&
    potvrzenoHeslem === true &&
    typeof psanePotvrzeni === 'string' &&
    psanePotvrzeni.trim().toUpperCase() === 'SMAZAT'
  );
}

/** Ověří, že obrazovka účtu v konkrétní aplikaci drží jednotný kontrakt. */
export function overKontraktUctu(obrazovka = OBRAZOVKA_UCTU_RODICE) {
  const chyby = [];
  if (obrazovka?.nazev?.cs !== 'Účet rodiče (Synthesis ID)') {
    chyby.push('název obrazovky musí být „Účet rodiče (Synthesis ID)"');
  }
  const ids = (obrazovka?.polozky ?? []).map((p) => p.id);
  if (JSON.stringify(ids) !== JSON.stringify([...PORADI_POLOZEK_UCTU])) {
    chyby.push(`pořadí položek musí být: ${PORADI_POLOZEK_UCTU.join(', ')}`);
  }
  if (obrazovka?.obnovaPinu?.cesta !== 'jen-pres-ucet-rodice') {
    chyby.push('obnova PINu musí být jen přes Účet rodiče');
  }
  if (obrazovka?.obnovaPinu?.lokalniObejitiPovoleno !== false) {
    chyby.push('lokální obejití PINu nesmí být povolené');
  }
  if (obrazovka?.smazaniUctu?.rozsah !== 'cely-ucet-vsechny-aplikace') {
    chyby.push('smazání musí mazat celý účet ze všech aplikací');
  }
  if (obrazovka?.smazaniUctu?.jenRelaceStaci !== false) {
    chyby.push('smazání jen relace nesmí stačit jako smazání účtu');
  }
  return { platny: chyby.length === 0, chyby };
}
