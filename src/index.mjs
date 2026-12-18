// Sdílený funkční základ ekosystému Synthesis — veřejné exporty.
// Jeden ekosystém: Synthesis Control je centrum účtů a informací, Účet rodiče
// (Synthesis ID) je stejný napříč projekty a rodičovská sekce má jednotnou
// strukturu podle vzoru Bezpečně se Samem.

export const SYNTHESIS_ZAKLAD_VERZE = '0.1.0';

export * from './design.mjs';
export * from './rodicovska-sekce.mjs';
export * from './ucet-rodice.mjs';
export * from './updater.mjs';
export * from './control.mjs';
export * from './profily.mjs';
export * from './prepinace.mjs';
