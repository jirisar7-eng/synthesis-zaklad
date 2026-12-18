// Registrace projektu v Synthesis Control.
// Nový projekt se zakládá jako skrytá karta ve stavu „prepared": není veřejně
// vidět a všechny přepínače má vypnuté. Viditelnost v rozcestníku není
// aktivace funkce — zapíná se zvlášť a až po schválení.

import { OZNACENI_NEOVERENEHO_OBSAHU } from './design.mjs';
import { DEFINICE_PREPINACU, vychoziHodnotyPrepinacu } from './prepinace.mjs';
import { RODICOVSKA_SEKCE_VERZE } from './rodicovska-sekce.mjs';
import { UCET_RODICE_VERZE } from './ucet-rodice.mjs';
import { UPDATER_VERZE } from './updater.mjs';

export const CONTROL_MANIFEST_VERZE = '0.1.0';
export const STAVY_PROJEKTU = Object.freeze(['prepared', 'aktivni', 'archivovany']);
export const VIDITELNOSTI_KARTY = Object.freeze(['hidden', 'verejna']);

const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Vytvoří registrační manifest nového projektu. Stav, viditelnost i přepínače
 * jsou pevně dané základem — volající je nemůže při založení zapnout.
 */
export function vytvorRegistracniManifest({ id, nazev, popis } = {}) {
  return Object.freeze({
    manifestVerze: CONTROL_MANIFEST_VERZE,
    id: id ?? null,
    nazev: Object.freeze({ cs: nazev?.cs ?? null, sk: nazev?.sk ?? null }),
    popis: Object.freeze({ cs: popis?.cs ?? null, sk: popis?.sk ?? null }),
    stav: 'prepared',
    karta: Object.freeze({ viditelnost: 'hidden', verejneViditelna: false }),
    prepinace: vychoziHodnotyPrepinacu(),
    ekosystem: Object.freeze({
      centrumUctuAInformaci: 'Synthesis Control',
      ucetRodice: 'Synthesis ID',
      ucetRodiceVerze: UCET_RODICE_VERZE,
      rodicovskaSekceVerze: RODICOVSKA_SEKCE_VERZE,
      updaterVerze: UPDATER_VERZE,
      jazyky: Object.freeze(['cs', 'sk']),
    }),
    obsah: Object.freeze({
      odborneOveren: false,
      oznaceni: OZNACENI_NEOVERENEHO_OBSAHU,
    }),
  });
}

/**
 * Ověří registrační manifest. Projekt ve stavu „prepared" musí být skrytý
 * a mít všechny přepínače vypnuté; archivovaný projekt nesmí být veřejný.
 */
export function overRegistracniManifest(manifest) {
  const chyby = [];
  if (manifest === null || typeof manifest !== 'object') {
    return { platny: false, chyby: ['manifest musí být objekt'] };
  }
  if (typeof manifest.id !== 'string' || !ID_RE.test(manifest.id)) {
    chyby.push('id projektu musí být slug z malých písmen, číslic a pomlček');
  }
  if (!manifest.nazev?.cs || !manifest.nazev?.sk) chyby.push('název musí být česky i slovensky');
  if (!manifest.popis?.cs || !manifest.popis?.sk) chyby.push('popis musí být česky i slovensky');
  if (!STAVY_PROJEKTU.includes(manifest.stav)) {
    chyby.push(`stav musí být jeden z: ${STAVY_PROJEKTU.join(', ')}`);
  }
  if (!VIDITELNOSTI_KARTY.includes(manifest.karta?.viditelnost)) {
    chyby.push(`viditelnost karty musí být jedna z: ${VIDITELNOSTI_KARTY.join(', ')}`);
  }
  if (manifest.stav === 'prepared') {
    if (manifest.karta?.viditelnost !== 'hidden' || manifest.karta?.verejneViditelna !== false) {
      chyby.push('projekt ve stavu prepared musí mít skrytou kartu');
    }
    for (const def of DEFINICE_PREPINACU) {
      if (manifest.prepinace?.[def.id] !== false) {
        chyby.push(`přepínač ${def.id} musí být ve stavu prepared vypnutý`);
      }
    }
  }
  if (manifest.stav === 'archivovany' && manifest.karta?.verejneViditelna === true) {
    chyby.push('archivovaný projekt nesmí být veřejně viditelný');
  }
  const jazyky = manifest.ekosystem?.jazyky ?? [];
  if (!jazyky.includes('cs') || !jazyky.includes('sk')) {
    chyby.push('projekt musí podporovat češtinu i slovenštinu');
  }
  if (manifest.obsah?.odborneOveren === false && !manifest.obsah?.oznaceni?.cs) {
    chyby.push('odborně neověřený obsah musí nést pravdivé označení');
  }
  return { platny: chyby.length === 0, chyby };
}
