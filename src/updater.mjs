// Kontrakt aktualizací ekosystému Synthesis.
// Metadata nesou waveId společné vlny a SHA-256 balíčku; instalace smí začít
// až po ověření otisku. Instalace aktualizace je bez rodičovského PINu.

export const UPDATER_VERZE = '0.1.0';
export const INSTALACE_AKTUALIZACE_BEZ_PINU = true;

export const STAVY_AKTUALIZACE = Object.freeze([
  'neznama',
  'kontrola',
  'aktualni',
  'dostupna',
  'stahovani',
  'overovani-sha256',
  'pripravena-k-instalaci',
  'instalace',
  'hotovo',
  'odmitnuta-sha',
  'chyba',
]);

// Vysvětlení pro rodiče: APK mimo Google Play může vyvolat varování Play Protect.
export const VYSVETLENI_PLAY_PROTECT = Object.freeze({
  cs:
    'Android může při instalaci mimo Google Play zobrazit varování Play Protect. ' +
    'Před instalací zkontrolujte název aplikace a verzi. Aplikace před instalací ' +
    'ověřila otisk SHA-256 balíčku. Play Protect nevypínejte natrvalo; ' +
    'pokud si nejste jistí, instalaci zrušte a ověřte zdroj aktualizace.',
  sk:
    'Android môže pri inštalácii mimo Google Play zobraziť varovanie Play Protect. ' +
    'Pred inštaláciou skontrolujte názov aplikácie a verziu. Aplikácia pred inštaláciou ' +
    'overila odtlačok SHA-256 balíčka. Play Protect nevypínajte natrvalo; ' +
    'ak si nie ste istí, inštaláciu zrušte a overte zdroj aktualizácie.',
});

const WAVE_ID_RE = /^SYN-VLNA-\d{4}-\d{2}-\d{2}$/;
const SHA256_RE = /^[a-f0-9]{64}$/i;
const VERZE_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const APLIKACE_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function jePlatneWaveId(waveId) {
  return typeof waveId === 'string' && WAVE_ID_RE.test(waveId);
}

export function jePlatnySha256(sha256) {
  return typeof sha256 === 'string' && SHA256_RE.test(sha256);
}

/**
 * Ověří metadata aktualizace. Vrací { platna, chyby, metadata } — metadata
 * jsou normalizovaná (sha256 malými písmeny) jen když jsou platná.
 */
export function overMetadataAktualizace(vstup) {
  const chyby = [];
  if (vstup === null || typeof vstup !== 'object' || Array.isArray(vstup)) {
    return { platna: false, chyby: ['metadata musí být objekt'], metadata: null };
  }
  const m = vstup;
  if (typeof m.aplikaceId !== 'string' || !APLIKACE_ID_RE.test(m.aplikaceId)) {
    chyby.push('aplikaceId musí být slug z malých písmen, číslic a pomlček');
  }
  if (typeof m.verze !== 'string' || !VERZE_RE.test(m.verze)) {
    chyby.push('verze musí mít tvar X.Y.Z');
  }
  if (!jePlatneWaveId(m.waveId)) {
    chyby.push('waveId musí mít tvar SYN-VLNA-RRRR-MM-NN');
  }
  if (!jePlatnySha256(m.sha256)) {
    chyby.push('sha256 musí být 64 hexadecimálních znaků');
  }
  if (typeof m.url !== 'string' || !m.url.startsWith('https://')) {
    chyby.push('url balíčku musí být https');
  } else {
    try {
      const url = new URL(m.url);
      if (url.username || url.password) chyby.push('url balíčku nesmí nést přihlašovací údaje');
    } catch {
      chyby.push('url balíčku není platná URL');
    }
  }
  if (m.velikostBajtu !== undefined && (!Number.isInteger(m.velikostBajtu) || m.velikostBajtu <= 0)) {
    chyby.push('velikostBajtu musí být kladné celé číslo');
  }
  if (m.poznamky !== undefined && (!m.poznamky?.cs || !m.poznamky?.sk)) {
    chyby.push('poznámky k vydání musí být česky i slovensky');
  }
  if (chyby.length > 0) return { platna: false, chyby, metadata: null };
  return {
    platna: true,
    chyby,
    metadata: Object.freeze({
      aplikaceId: m.aplikaceId,
      verze: m.verze,
      waveId: m.waveId,
      sha256: m.sha256.toLowerCase(),
      url: m.url,
      velikostBajtu: m.velikostBajtu ?? null,
      poznamky: m.poznamky
        ? Object.freeze({ cs: m.poznamky.cs, sk: m.poznamky.sk })
        : null,
      instalaceBezPinu: INSTALACE_AKTUALIZACE_BEZ_PINU,
      playProtectVysvetleni: VYSVETLENI_PLAY_PROTECT,
    }),
  };
}

/** Porovná verze X.Y.Z; vrací -1, 0 nebo 1. Neplatná verze je vždy „starší". */
export function porovnejVerze(a, b) {
  const casti = (v) =>
    typeof v === 'string' && VERZE_RE.test(v)
      ? v.split('-')[0].split('.').map(Number)
      : null;
  const ca = casti(a);
  const cb = casti(b);
  if (ca === null && cb === null) return 0;
  if (ca === null) return -1;
  if (cb === null) return 1;
  for (let i = 0; i < 3; i += 1) {
    if (ca[i] !== cb[i]) return ca[i] < cb[i] ? -1 : 1;
  }
  return 0;
}

export function jeNovejsiVerze(kandidat, soucasna) {
  return porovnejVerze(kandidat, soucasna) > 0;
}

/**
 * Stavový automat aktualizace. Klíčové pravidlo: do instalace se jde jen
 * z „pripravena-k-instalaci", kam se lze dostat jedině po úspěšném ověření
 * SHA-256. Nesouhlas otisku končí ve stavu „odmitnuta-sha".
 */
export function dalsiStavAktualizace(stav, udalost) {
  const prechody = {
    neznama: { 'zacit-kontrolu': 'kontrola' },
    kontrola: { 'zadna-nova': 'aktualni', 'nova-dostupna': 'dostupna', chyba: 'chyba' },
    aktualni: { 'zacit-kontrolu': 'kontrola' },
    dostupna: { 'zacit-stahovani': 'stahovani', chyba: 'chyba' },
    stahovani: { 'stazeno': 'overovani-sha256', chyba: 'chyba' },
    'overovani-sha256': {
      'sha-souhlasi': 'pripravena-k-instalaci',
      'sha-nesouhlasi': 'odmitnuta-sha',
      chyba: 'chyba',
    },
    'pripravena-k-instalaci': { 'zacit-instalaci': 'instalace', chyba: 'chyba' },
    instalace: { 'nainstalovano': 'hotovo', chyba: 'chyba' },
    hotovo: { 'zacit-kontrolu': 'kontrola' },
    'odmitnuta-sha': { 'zacit-kontrolu': 'kontrola' },
    chyba: { 'zacit-kontrolu': 'kontrola' },
  };
  return prechody[stav]?.[udalost] ?? stav;
}
