# Nuovi colori e font del brand

Stato: approvato; font aggiornati con i file forniti dal club.

## Intento

Allineare il sito alla nuova linea guida del brand Sub Nettuno, per colori e font.

## Obiettivi e limiti

- Applicare la palette e i font a tutto il sito, inclusa `1-grado-instagram`.
- Non cambiare layout, testi o struttura delle pagine.
- Il risultato non va bene se testi o bottoni diventano meno leggibili.

## Colori

| Colore | Valore | Uso |
|---|---|---|
| Blu Profondo | `#002469` | titoli, testi in evidenza, link, bottoni, footer |
| Blu Nettuno | `#0690be` | fasce, sottolineature, bordi, hover |
| Turchese | `#37b9c4` | accenti e decorazioni, con testo Blu Profondo |
| Grigio Acqua | `#dce8eb` | sfondi alternati e separatori |
| Bianco | `#ffffff` | sfondo principale |

- L'arancione viene eliminato.
- Contrasto: il bianco su Blu Nettuno (circa 3,7:1) solo per testi grandi; niente testo bianco su Turchese.
- Vanno sostituiti anche i colori scritti a mano: viola nei link e nelle citazioni degli articoli, `theme-color` e manifest, blu nei componenti, SVG delle onde.
- I colori di errore e successo e i grigi neutri dei testi restano.

## Font

- Pattanakarn per i titoli, Aileron per i testi, al posto di Fraunces e Figtree.
- Si rimuove Google Fonts.
- Aileron da Adobe Fonts, con il kit fornito dal club: `https://use.typekit.net/siq2evd.css`.
- Pattanakarn: file TTF forniti dal club (`fonnts.com-70430.zip`), ospitati in `public/fonts/`. I file riportano "Copyright (c) 2019, Jipatype (Anupap Jaichumnan) All rights reserved" e nessuna licenza. Il 2026-12-05 il club ha riferito di aver ricevuto l'approvazione dell'autore.

## Approcci considerati

- **A:** colori e Aileron subito, Pattanakarn quando ci sono i file. Si pubblica prima; titoli provvisori per un periodo. Proposto.
- **B:** pubblicare tutto insieme. Blocca anche i colori.
- **C:** sostituto gratuito di Pattanakarn. Si scosta dalla linea guida.

## Lasciato a chi implementa

Nomi dei token, sfumature intermedie per hover e sfondi (derivate dalla palette), pesi dei font da caricare.

## Verifica

Build, lint e controllo visivo delle pagine principali su desktop e mobile.
