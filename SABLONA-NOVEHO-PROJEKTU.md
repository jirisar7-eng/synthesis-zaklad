# Šablona nového projektu se Samem

Postup založení nového projektu ze sdíleného základu Synthesis
(`synthesis-zaklad` 0.1.0). Cíl: projekt od prvního dne funguje jako součást
jednoho ekosystému — stejný Účet rodiče, stejná rodičovská sekce, stejný
updater, registrace v Controlu a přepínače vypnuté.

> Nic z tohoto postupu samo o sobě nic nezveřejňuje ani nenasazuje.
> Push, merge, deploy, zveřejnění karty i zapnutí přepínače jsou brány,
> které schvaluje Jiří pro konkrétní verzi a artefakt.

## 1. Rozhodnutí a záznam

- [ ] Jiří projekt schválil (návrh ≠ schválené zadání).
- [ ] V Notionu je kniha projektu na správné polici knihovny a zapsaná
      v rejstříku; rozhodnutí a stav se zapisují průběžně a ověřují zpětným
      čtením.
- [ ] Název CZ i SK, krátký popis CZ i SK, slug projektu
      (`maly-slug-se-samem`).

## 2. Založení ze základu

- [ ] Zkopírovat moduly základu (nebo balíček připojit jako závislost, až
      bude existovat sdílená distribuce) a zaznamenat verzi základu.
- [ ] Projekt stavět modulárně v malých souborech; vlastní paletu ani
      vlastní strukturu rodičovské sekce nevymýšlet.
- [ ] Designové tokeny převzít ze `src/design.mjs` (klidný vzhled Sama,
      světlá/tmavá/OLED varianta, text dítěte min. 17 px, dotyk min. 48 px,
      žádné blikání ani časové limity v dětském tréninku, max. 3 odpovědi).

## 3. Registrace v Synthesis Control

- [ ] Vytvořit registrační manifest přes `vytvorRegistracniManifest(...)`
      a ověřit `overRegistracniManifest(...)`.
- [ ] Stav `prepared`, karta skrytá (`hidden`), všechny přepínače vypnuté.
      Viditelnost karty v rozcestníku není aktivace funkce.
- [ ] Zveřejnění karty až po schválení, přes Control, bez nasazení kódu.

## 4. Účet rodiče (Synthesis ID)

- [ ] Obrazovka „Účet rodiče (Synthesis ID)" přesně podle kontraktu
      `src/ucet-rodice.mjs` — stejný název, pořadí položek, stavy i ovládání
      jako v ostatních aplikacích. Centrum účtů je Synthesis Control,
      aplikace nezakládá vlastní paralelní účty.
- [ ] Aplikace funguje i bez účtu (data lokálně); účet zakládá jen rodič,
      děti jsou profily pod ním.
- [ ] Obnova PINu jen přes účet (přihlášení + ověřený e-mail). Žádné lokální
      obejití PINu.
- [ ] Smazání účtu maže celý účet ze všech aplikací, s potvrzením heslem
      a psaným potvrzením. Odhlášení se nesmí tvářit jako smazání.
- [ ] PIN, hesla, tokeny a API klíče se nikdy nesynchronizují.

## 5. Sekce pro rodiče a PIN brány

- [ ] 5 kategorií v jednotném pořadí podle `src/rodicovska-sekce.mjs`
      (Dítě a hry/obsah, Nastavení, Účet a propojení, Zabezpečení a data,
      Aplikace); projekt smí položky vynechat, nesmí měnit pořadí ani
      `pinGate` přebíraných položek. Ověřit `overRodicovskouSekci(...)`.
- [ ] Za PINem jen chráněné věci (pokrok dítěte, export/smazání dat, citlivé
      přepínače). Běžné věci bez PINu: zvuk, vzhled, jazyk, nápověda,
      soukromí, přihlášení — a **instalace aktualizací bez PINu**.

## 6. Sdílené profily

- [ ] Profil dítěte ověřovat `overSdilenyProfil(...)` před uložením
      i synchronizací. Povolené: přezdívka, věková kategorie, volitelně rok
      narození, avatar, jazyk, sdílené nastavení.
- [ ] Nikdy do profilu: adresa, krizové údaje (jen Bezpečně se Samem),
      přesné datum narození, PIN, hesla, tokeny, API klíče. Zakázaný údaj
      profil odmítá jako celek.

## 7. Přepínače

- [ ] Všechny přepínače výchozí vypnuté, vyhodnocení fail-closed přes
      `jePrepinacZapnuty(...)`. Citlivý přepínač zapíná až schvalovací
      záznam v Controlu; chybějící nebo neplatná hodnota = vypnuto.
- [ ] Citlivé funkce (volný AI hovor, veřejná beta, chat pro dospělé,
      veřejné žebříčky) se bez samostatného bezpečnostního posouzení
      a schválení nezapínají.

## 8. Aktualizace (updater)

- [ ] Metadata aktualizace podle `src/updater.mjs`: `aplikaceId`, `verze`,
      `waveId` společné vlny (`SYN-VLNA-RRRR-MM-NN`), `sha256` balíčku,
      https URL, poznámky CZ i SK. Ověřit `overMetadataAktualizace(...)`.
- [ ] Instalace až po ověření SHA-256; nesouhlas = odmítnutí
      (`odmitnuta-sha`), nikdy instalace „i tak".
- [ ] Před instalací zobrazit vysvětlení Play Protect CZ/SK
      (`VYSVETLENI_PLAY_PROTECT`). Instalace bez PINu.
- [ ] Společné nasazení více aplikací má jedno ID vlny a manifest vlny
      s atestací po každém kroku.

## 9. Obsah a texty

- [ ] Všechny texty CZ i SK; s každou verzí aktualizovat informace
      v aplikaci i na webu tak, aby odpovídaly skutečnému stavu.
- [ ] Obsah odborně neověřený pravdivě označit
      (`oznaceniNeoverenehoObsahu(...)`), dokud neproběhne odborná
      a právní revize.
- [ ] Obrázek musí odpovídat otázce, počtu i tématu; ilustrace se Samem
      nebo oficiální piktogramy, ne ošklivé SVG.

## 10. Ověření před předáním

- [ ] Testy projektu zelené, včetně pravidel převzatých ze základu
      (`npm test`).
- [ ] Screenshoty na mobilní šířce vlastním okem zkontrolované (ořezy,
      horní bezpečná zóna, shoda textu s obrázkem, duplicity).
- [ ] Stav ověřen na zařízení, nebo pravdivě označený `NOT_VERIFIED`.
- [ ] Žádné secrety v kódu, Gitu, Notionu ani logech — jen aliasy
      a reference.
- [ ] Předání Jiřímu: verze, co je hotové, co je `NOT_VERIFIED`, jaká brána
      je další (schválení / push / nasazení). Bez jeho schválení se
      nepushuje, nemerguje ani nenasazuje.
