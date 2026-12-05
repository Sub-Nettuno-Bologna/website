# Colori e font del brand: piano di implementazione

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** applicare palette e font del brand a tutto il sito.

**Architecture:** i colori e i font passano dai token `@theme` in `src/styles/global.css`; i valori scritti a mano vengono sostituiti con i token.

**Tech Stack:** Astro, Tailwind 4, Adobe Fonts (Aileron), file locali (Pattanakarn).

**Spec:** `docs/superpowers/specs/2026-12-05-brand-colori-font-design.md`

## Global Constraints

- Blu Nettuno `#0690be`, Blu Profondo `#002469`, Turchese `#37b9c4`, Grigio Acqua `#dce8eb`, Bianco `#ffffff`.
- Testo bianco su Blu Nettuno solo se grande; mai testo bianco su Turchese.
- Nessun cambio a layout, testi o struttura. Grigi neutri e colori di errore e successo restano.
- Aileron: `https://use.typekit.net/siq2evd.css`, famiglia `"aileron"`, pesi 100, 400, 700, 900.
- Nessun commit o push senza richiesta esplicita.
- File Pattanakarn: inclusi nel repository dopo che il club ha riferito l'approvazione dell'autore (2026-12-05).

## Review Focus

- Pesi 500 e 600 sui testi: Aileron dal kit non li ha, il risultato deve restare leggibile e con gerarchia chiara.
- Titoli lunghi su schermo da 360 px: il nuovo font non deve causare tagli o scorrimento orizzontale.
- Lettere accentate italiane (à è é ì ò ù È) nei titoli: stesso font del resto.
- Adobe Fonts non raggiungibile: il testo si vede con il font di sistema.
- Stati hover e focus dei bottoni: contrasto leggibile.

---

### Task 1: Font

**Files:**
- Create: `public/fonts/pattanakarn-{thin,light,regular,medium,extrabold,black,bold-italic,black-italic}.ttf` (da `~/Downloads/fonnts.com-70430.zip`, senza conversione)
- Modify: `src/layouts/Layout.astro` (righe 73-87), `src/styles/global.css`

**Interfaces:**
- Produces: `--font-display: "Pattanakarn", "aileron", ui-sans-serif, sans-serif`; `--font-body: "aileron", ui-sans-serif, system-ui, sans-serif`.

- [ ] Copiare i file con i nomi sopra.
- [ ] Aggiungere gli `@font-face` con `font-display: swap`: thin 100, light 300, regular 400, medium 500, extrabold `600 800` (manca il Bold dritto), black 900, bold-italic 700 corsivo, black-italic 900 corsivo.
- [ ] Sostituire in `Layout.astro` preconnect e link di Google Fonts con preconnect a `https://use.typekit.net` e il foglio di stile Adobe.
- [ ] Aggiornare i due token.
- [ ] Verifica: `grep -rnE "fonts\.g|Fraunces|Figtree" src` non restituisce nulla.

### Task 2: Palette

**Files:**
- Modify: `src/styles/global.css`, `src/components/primitives/Button.astro`, `src/components/layout/site/Header.astro`

**Interfaces:**
- Produces: `--color-primary: #002469`, `--color-brand: #0690be`, `--color-accent: #37b9c4`, `--color-surface: #dce8eb`, `--color-info: #dce8eb`; `--color-secondary` è un hover di `primary` ricavato con `color-mix`.

- [ ] Definire i token; `tertiary` diventa Blu Profondo.
- [ ] Rimuovere `--color-orange` e `--color-orange-strong` dopo il Task 3.
- [ ] Onda del bottone bianco: Grigio Acqua. Badge o testi su `accent`: testo `primary` (incluso `PostArticle.astro:31`).

### Task 3: Colori scritti a mano

**Files:**
- Modify: `src/styles/global.css` (citazioni e link `.post-prose`, `#f7f8fb`), `src/layouts/Layout.astro:40` e `public/site.webmanifest:9` (theme color `#002469`), `src/features/courses/CourseCertification.astro`, `src/features/staff/StaffList.astro`, `src/components/layout/SectionHeader.astro:63`, `src/pages/1-grado-instagram.astro`, `src/components/visuals/animations/Bubbles.astro`, `public/wave-haikei.svg`

- [ ] Link articoli `primary`, bordo citazioni `brand`, sfondi chiari `surface`.
- [ ] In `1-grado-instagram`: arancione sostituito da Turchese con testo Blu Profondo; quasi nero `#111112` sostituito da Blu Profondo.
- [ ] Verifica: `grep -rniE "orange|#ff991c|#8b5cf6|#7c3aed|#380099|#111112|blue-(50|200|800|900)" src public` non restituisce nulla (escluse le pagine con prefisso `_`, non pubblicate).

### Task 4: Controllo finale

- [ ] `pnpm build` termina senza errori; `pnpm lint` non introduce nuovi errori.
- [ ] Con `pnpm dev`, controllare home, un corso, un articolo, contatti e `1-grado-instagram` a 360 px e 1440 px, seguendo i punti di Review Focus.
