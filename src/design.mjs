// Designové tokeny Sama — klidný, předvídatelný vzhled napříč ekosystémem Synthesis.
// Čistá data bez závislostí. Konkrétní aplikace tokeny přebírá, nevymýšlí vlastní paletu.

export const DESIGN_VERZE = '0.1.0';

export const BARVY = Object.freeze({
  svetly: Object.freeze({
    pozadi: '#f7f5ef',
    povrch: '#ffffff',
    povrchTlumeny: '#eef3f1',
    text: '#1d2a2e',
    textTlumeny: '#4d5f63',
    primarni: '#1f7a6d',
    primarniText: '#ffffff',
    akcent: '#f2b544',
    uspech: '#2e7d4f',
    varovani: '#9a6a00',
    chyba: '#b3261e',
    okraj: '#d8e0dc',
  }),
  tmavy: Object.freeze({
    pozadi: '#141a1c',
    povrch: '#1e2629',
    povrchTlumeny: '#273134',
    text: '#eef3f1',
    textTlumeny: '#b9c6c2',
    primarni: '#4db8a6',
    primarniText: '#0d1f1b',
    akcent: '#f2b544',
    uspech: '#7bc796',
    varovani: '#e3b959',
    chyba: '#f2a49e',
    okraj: '#39464a',
  }),
  oled: Object.freeze({
    pozadi: '#000000',
    povrch: '#0a0f10',
    povrchTlumeny: '#12181a',
    text: '#eef3f1',
    textTlumeny: '#b9c6c2',
    primarni: '#4db8a6',
    primarniText: '#0d1f1b',
    akcent: '#f2b544',
    uspech: '#7bc796',
    varovani: '#e3b959',
    chyba: '#f2a49e',
    okraj: '#232d30',
  }),
});

export const TYPOGRAFIE = Object.freeze({
  // Text pro dítě minimálně 17 px, vedlejší text minimálně 15 px.
  ditePx: 17,
  vedlejsiPx: 15,
  nadpisPx: 24,
  velkyNadpisPx: 32,
  radkovani: 1.45,
  fontRodina: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
});

export const MEZERY = Object.freeze({
  xs: 4,
  s: 8,
  m: 16,
  l: 24,
  xl: 40,
});

export const TVARY = Object.freeze({
  radiusKarta: 18,
  radiusTlacitko: 14,
  radiusPilulka: 999,
  // Minimální dotykový cíl pro prsty dítěte i seniora.
  minDotykPx: 48,
  maxSirkaObsahuPx: 720,
});

export const POHYB = Object.freeze({
  // Klidný režim: žádné blikání, žádné časové limity v dětském tréninku.
  blikaniPovoleno: false,
  casoveLimityVDetskemTreninku: false,
  maxOdpovediNajednou: 3,
  jednaOtazkaNajednou: true,
  prechodMs: 180,
  respektovatSnizenyPohyb: true,
});

export const JAZYKY = Object.freeze(['cs', 'sk']);

// Obsah aplikací je odborně neověřený a musí to být pravdivě označené.
export const OZNACENI_NEOVERENEHO_OBSAHU = Object.freeze({
  cs: 'Obsah zatím není odborně ověřený.',
  sk: 'Obsah zatiaľ nie je odborne overený.',
});

export function oznaceniNeoverenehoObsahu(jazyk = 'cs') {
  return OZNACENI_NEOVERENEHO_OBSAHU[jazyk] ?? OZNACENI_NEOVERENEHO_OBSAHU.cs;
}

export const DESIGN = Object.freeze({
  verze: DESIGN_VERZE,
  barvy: BARVY,
  typografie: TYPOGRAFIE,
  mezery: MEZERY,
  tvary: TVARY,
  pohyb: POHYB,
  jazyky: JAZYKY,
});
