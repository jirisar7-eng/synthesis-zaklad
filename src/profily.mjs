// Sdílený profil dítěte napříč ekosystémem Synthesis.
// Profil patří pod Účet rodiče (Synthesis ID) a sdílí se mezi aplikacemi,
// proto smí nést jen bezpečné údaje: přezdívku, věkovou kategorii, volitelně
// rok narození, avatar, jazyk a sdílené nastavení.
//
// Nikdy sem nepatří: adresa a krizové údaje (ty patří jen do Bezpečně se
// Samem), přesné datum narození, PIN, hesla, tokeny ani API klíče.
// Zakázaný klíč profil odmítá jako celek — tiše se nemaže.

export const PROFILY_VERZE = '0.1.0';

export const VEKOVE_KATEGORIE = Object.freeze([
  'predskolni-s-dospelem',
  '1-stupen',
  '2-stupen',
  'stredoskolska',
  'dospela',
  'seniorska',
]);

export const POVOLENE_KLICE_PROFILU = Object.freeze([
  'id',
  'prezdivka',
  'vekovaKategorie',
  'rokNarozeni',
  'avatarId',
  'jazyk',
  'nastaveni',
]);

export const POVOLENE_KLICE_NASTAVENI = Object.freeze([
  'zvuk',
  'vzhled',
  'klidnyRezim',
  'velikostTextu',
]);

// Porovnává se po odstranění diakritiky, pomlček a podtržítek a převedení
// na malá písmena, takže „api-klíč", „apiKlic" i „API_KEY" jsou stejný zákaz.
const ZAKAZANE_KLICE = new Set([
  'adresa', 'address', 'ulice', 'street', 'psc', 'zip', 'bydliste', 'mestoBydliste',
  'krizoveUdaje', 'krizovyKontakt', 'nouzovyKontakt', 'emergencyContact',
  'zdravotniUdaje', 'diagnoza', 'leky',
  'datumNarozeni', 'dateOfBirth', 'birthDate', 'presneDatumNarozeni', 'rodneCislo',
  'pin', 'rodicovskyPin', 'heslo', 'password',
  'token', 'accessToken', 'refreshToken', 'session', 'sessionToken',
  'apiKlic', 'apiKey', 'secret', 'tajemstvi',
].map(normalizujKlic));

function normalizujKlic(klic) {
  return String(klic)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[-_\s]/g, '')
    .toLowerCase();
}

function najdiZakazaneKlice(hodnota, cesta, nalezene) {
  if (hodnota === null || typeof hodnota !== 'object') return;
  for (const [klic, v] of Object.entries(hodnota)) {
    const zde = cesta ? `${cesta}.${klic}` : klic;
    if (ZAKAZANE_KLICE.has(normalizujKlic(klic))) nalezene.push(zde);
    najdiZakazaneKlice(v, zde, nalezene);
  }
}

/**
 * Ověří sdílený profil. Vrací { platny, chyby }.
 * @param {unknown} profil
 * @param {{ letos?: number }} [volby] aktuální rok pro kontrolu roku narození
 */
export function overSdilenyProfil(profil, { letos = new Date().getFullYear() } = {}) {
  const chyby = [];
  if (profil === null || typeof profil !== 'object' || Array.isArray(profil)) {
    return { platny: false, chyby: ['profil musí být objekt'] };
  }

  const zakazane = [];
  najdiZakazaneKlice(profil, '', zakazane);
  for (const klic of zakazane) {
    chyby.push(`zakázaný údaj ve sdíleném profilu: ${klic}`);
  }

  for (const klic of Object.keys(profil)) {
    if (!POVOLENE_KLICE_PROFILU.includes(klic) && !zakazane.includes(klic)) {
      chyby.push(`nepovolený klíč profilu: ${klic}`);
    }
  }

  if (typeof profil.id !== 'string' || profil.id.trim() === '') {
    chyby.push('id profilu je povinné');
  }
  if (
    typeof profil.prezdivka !== 'string' ||
    profil.prezdivka.trim() === '' ||
    profil.prezdivka.trim().length > 40
  ) {
    chyby.push('přezdívka musí mít 1–40 znaků');
  }
  if (!VEKOVE_KATEGORIE.includes(profil.vekovaKategorie)) {
    chyby.push(`věková kategorie musí být jedna z: ${VEKOVE_KATEGORIE.join(', ')}`);
  }
  if (profil.rokNarozeni !== undefined && profil.rokNarozeni !== null) {
    // Jen rok, nikdy přesné datum — řetězec s datem se odmítá.
    if (!Number.isInteger(profil.rokNarozeni)) {
      chyby.push('rokNarozeni smí být jen celé číslo roku, ne přesné datum');
    } else if (profil.rokNarozeni < 1900 || profil.rokNarozeni > letos) {
      chyby.push(`rokNarozeni musí být mezi 1900 a ${letos}`);
    }
  }
  if (profil.jazyk !== undefined && !['cs', 'sk'].includes(profil.jazyk)) {
    chyby.push('jazyk profilu musí být cs nebo sk');
  }
  if (profil.nastaveni !== undefined) {
    if (profil.nastaveni === null || typeof profil.nastaveni !== 'object') {
      chyby.push('nastavení profilu musí být objekt');
    } else {
      for (const klic of Object.keys(profil.nastaveni)) {
        if (!POVOLENE_KLICE_NASTAVENI.includes(klic)) {
          chyby.push(`nepovolený klíč nastavení: ${klic}`);
        }
      }
    }
  }
  return { platny: chyby.length === 0, chyby };
}
