# Synthesis základ

Sdílený funkční základ ekosystému Synthesis, verze **0.1.0**. Lokální balíček
bez závislostí (čisté ESM moduly, Node 24), ze kterého vycházejí nové projekty
se Samem. **Zdroj pushnutý do tohoto repa po schválení Jiřího 18. 12. 2026; žádný deploy bez schválení**
pro konkrétní verzi a artefakt.

## Proč existuje

Všechny projekty se Samem mají fungovat jako **jeden ekosystém**, i když jsou
to různé aplikace:

- **Synthesis Control** je centrum účtů a informací.
- **Účet rodiče (Synthesis ID)** je jeden účet, stejná obrazovka a stejné
  ovládání ve všech aplikacích.
- **Sekce pro rodiče** má jednotnou strukturu a kategorie; výchozí vzor je
  propracovanější Bezpečně se Samem, ostatní projekty z něj vycházejí
  zjednodušeně (liší se jen obsah).
- **PIN jen na chráněné věci.** Běžné a necitlivé věci jsou bez PINu, včetně
  instalace aktualizací.
- **Aktualizace** jedou přes společný kontrakt: metadata vlny (`waveId`),
  ověření SHA-256 před instalací a vysvětlení varování Play Protect.
- **Nový projekt** se v Controlu registruje jako skrytá karta ve stavu
  `prepared`, všechny přepínače vypnuté (fail-closed).
- **Design Sama** je klidný a předvídatelný, texty vždy **CZ + SK** a obsah,
  který není odborně ověřený, to musí mít pravdivě označené.

### Výjimky, které základ hlídá

- PIN, hesla, tokeny a API klíče se **nikdy nesynchronizují** mezi zařízeními
  ani aplikacemi.
- Adresa a krizové údaje patří **jen do Bezpečně se Samem** — do sdíleného
  profilu se nesmí dostat.
- Obnova rodičovského PINu je možná **jen přes Účet rodiče**, žádné lokální
  obejití (např. podržení tlačítka).
- Smazání účtu maže **celý účet ze všech aplikací**, ne jen relaci v jedné
  aplikaci, a nesmí se tak tvářit odhlášení.

## Moduly

| Soubor | Obsah |
| --- | --- |
| `src/design.mjs` | Designové tokeny Sama (barvy vč. tmavé a OLED varianty, typografie, mezery, tvary, klidný pohyb), jazyky CZ/SK, označení neověřeného obsahu |
| `src/rodicovska-sekce.mjs` | 5 kategorií sekce Pro rodiče, položky s `pinGate`, aktualizace bez PINu, validace proti jednotnému vzoru |
| `src/ucet-rodice.mjs` | Kontrakt obrazovky Účet rodiče (Synthesis ID): pořadí položek, stavy, obnova PINu jen přes účet, smazání celého účtu |
| `src/updater.mjs` | Validace metadat aktualizace (`waveId`, formát SHA-256, https URL), porovnání verzí, stavový automat, text o Play Protect CZ/SK |
| `src/control.mjs` | Registrační manifest projektu pro Control: `prepared`, skrytá karta, přepínače vypnuté, validace manifestu |
| `src/profily.mjs` | Validace sdíleného profilu dítěte; odmítá adresu, krizové údaje, přesné datum narození, PIN, hesla, tokeny a API klíče |
| `src/prepinace.mjs` | Přepínače fail-closed: výchozí vypnuté, citlivé navíc se schvalovacím záznamem |
| `src/index.mjs` | Veřejné exporty všech modulů |

Validace vracejí `{ platny/platna, chyby }` — chyby jsou česky a určeny
k zobrazení v interních nástrojích, ne dítěti.

## Použití

```js
import {
  vytvorRegistracniManifest,
  overRegistracniManifest,
  overMetadataAktualizace,
  jePrepinacZapnuty,
} from './src/index.mjs';

const manifest = vytvorRegistracniManifest({
  id: 'novy-projekt-se-samem',
  nazev: { cs: 'Nový projekt se Samem', sk: 'Nový projekt so Samom' },
  popis: { cs: 'Popis česky.', sk: 'Popis po slovensky.' },
});
overRegistracniManifest(manifest); // { platny: true, chyby: [] }

jePrepinacZapnuty('updater', {}); // false — fail-closed
```

Postup založení nového projektu popisuje
[SABLONA-NOVEHO-PROJEKTU.md](SABLONA-NOVEHO-PROJEKTU.md).

## Testy

```bash
npm test   # node --test, testy/*.test.mjs
```

Testy pokrývají pravidla základu: pořadí a PIN brány rodičovské sekce,
kontrakt účtu, metadata a stavy aktualizace, registraci v Controlu,
fail-closed přepínače a zákazy ve sdíleném profilu.

## Hranice

- Základ neobsahuje žádné secrety, tokeny ani přihlašovací údaje a žádné
  nesmí obsahovat ani projekt, který z něj vychází.
- Základ sám o sobě nic nenasazuje a nic nezapíná. Zapnutí přepínače,
  zveřejnění karty v rozcestníku, merge i deploy jsou brány se schválením
  Jiřího pro konkrétní verzi.
- Obsah projektů z tohoto základu je odborně neověřený, dokud neproběhne
  odborná a právní revize; aplikace to musí pravdivě označovat.
