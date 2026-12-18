// Přepínače (feature flags) ekosystému Synthesis — fail-closed.
// Výchozí stav je vždy vypnutý. Zapnutý je přepínač jen při výslovné hodnotě
// `true`; citlivý přepínač navíc potřebuje schvalovací záznam. Neznámý
// přepínač, chybějící hodnota, jiný typ než boolean i chyba zdroje = vypnuto.

export const PREPINACE_VERZE = '0.1.0';

function definice(id, cs, sk, { citlivy = false } = {}) {
  return Object.freeze({
    id,
    nazev: Object.freeze({ cs, sk }),
    vychozi: false,
    citlivy,
    vyzadujeSchvaleni: citlivy,
  });
}

export const DEFINICE_PREPINACU = Object.freeze([
  definice('propojeni-aplikaci', 'Propojení aplikací přes Synthesis ID', 'Prepojenie aplikácií cez Synthesis ID'),
  definice('synchronizace-profilu', 'Synchronizace profilů a nastavení', 'Synchronizácia profilov a nastavení'),
  definice('verejna-beta', 'Veřejná beta', 'Verejná beta', { citlivy: true }),
  definice('volny-ai-hovor', 'Volný AI hovor', 'Voľný AI hovor', { citlivy: true }),
  definice('chat-pro-dospele', 'Chat pro dospělé', 'Chat pre dospelých', { citlivy: true }),
  definice('verejne-zebricky', 'Veřejné žebříčky', 'Verejné rebríčky', { citlivy: true }),
  definice('sdileni-pokroku', 'Sdílení pokroku mezi aplikacemi', 'Zdieľanie pokroku medzi aplikáciami'),
  definice('updater', 'Aktualizace přes updater', 'Aktualizácie cez updater'),
]);

export const ID_PREPINACU = Object.freeze(DEFINICE_PREPINACU.map((d) => d.id));

export function definicePrepinace(id) {
  return DEFINICE_PREPINACU.find((d) => d.id === id) ?? null;
}

/** Výchozí hodnoty všech přepínačů — všechny vypnuté. */
export function vychoziHodnotyPrepinacu() {
  return Object.freeze(Object.fromEntries(DEFINICE_PREPINACU.map((d) => [d.id, false])));
}

/**
 * Fail-closed vyhodnocení přepínače.
 * @param {string} id
 * @param {Record<string, unknown>} [hodnoty] hodnoty z Controlu / konfigurace
 * @param {{ schvaleni?: Record<string, unknown> }} [kontext] schvalovací záznamy
 */
export function jePrepinacZapnuty(id, hodnoty = {}, kontext = {}) {
  const def = definicePrepinace(id);
  if (def === null) return false;
  if (hodnoty === null || typeof hodnoty !== 'object') return false;
  if (hodnoty[id] !== true) return false;
  if (def.vyzadujeSchvaleni && kontext?.schvaleni?.[id] !== true) return false;
  return true;
}

/** Vyhodnotí všechny známé přepínače; neznámé klíče v hodnotách ignoruje. */
export function vyhodnotPrepinace(hodnoty = {}, kontext = {}) {
  return Object.freeze(
    Object.fromEntries(
      DEFINICE_PREPINACU.map((d) => [d.id, jePrepinacZapnuty(d.id, hodnoty, kontext)]),
    ),
  );
}
