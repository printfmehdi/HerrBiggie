# Herr Biggie UI Design Vorschläge

Diese Richtlinien sollen sicherstellen, dass die Kunden-App das Flair des echten Herr Biggie Döner-Kiosks in Siegen widerspiegelt. Grundlage sind die runde Architektur, die farbenfrohe Beleuchtung (Gelb, Lila, Grün, Rot) sowie der comicartige, urbane Stil des Logos.

## Farbpalette

| Zweck                     | Farbe (Hex) |
|---------------------------|-------------|
| Primäres Gelb             | `#FFC107`   |
| Akzent Lila               | `#A259FF`   |
| Akzent Grün               | `#00C853`   |
| Akzent Rot                | `#FF5252`   |
| Dunkler Hintergrund       | `#222222`   |
| Helles Grau für Flächen   | `#F5F5F5`   |

Diese Farben können als Tailwind-Konfiguration oder CSS-Variablen definiert werden, um sie konsistent im Projekt einzusetzen. Der Mix aus kräftigem Gelb und satten Akzentfarben erzeugt ein lebendiges Street-Food Feeling.

## Header-Design

- **Form**: Abgerundete Unterkante (`rounded-b-3xl`), um die runde Architektur des Kiosks aufzugreifen.
- **Hintergrund**: Farbverlauf von Lila nach Gelb (`bg-gradient-to-r from-purple-500 via-yellow-400 to-red-500`). Optional Neon-Glow per Schatten (`shadow-lg shadow-purple-400/50`).
- **Logo**: Comicartige Schrift (z.B. `Bangers` oder `Lilita One`). Durch Tailwind mit `font-bangers` eingebunden.
- **Navigation**: Klare Icons und kurze Titel. Burger-Menü für mobile Geräte.

```html
<header class="rounded-b-3xl bg-gradient-to-r from-purple-500 via-yellow-400 to-red-500 text-white shadow-lg shadow-purple-400/50">
  <div class="max-w-7xl mx-auto flex items-center justify-between px-4 py-3">
    <h1 class="text-3xl font-bangers tracking-wider">Herr Biggie</h1>
    <nav class="space-x-4 hidden md:flex">
      <a href="#menu" class="hover:text-yellow-200">Menü</a>
      <a href="#orders" class="hover:text-yellow-200">Bestellungen</a>
    </nav>
  </div>
</header>
```

## Typografie

- **Hauptschrift**: Klare Sans-Serif wie `Inter`, `Rubik` oder `Poppins` für gute Lesbarkeit.
- **Logo/Highlights**: Comic-/Graffiti-inspirierte Fonts wie `Bangers` oder `Lilita One`.
- **Größen**: Titel (`text-3xl` bis `text-4xl`), Standardtext (`text-base`), Buttons (`text-lg font-semibold`).

## Icons und Button-Styles

- **Icons**: Heroicons oder Font Awesome in der Linie "rounded". Linienbreite ca. `1.5`.
- **Buttons**: Große runde Buttons (`rounded-full`) mit deutlichem Schlagschatten (`shadow-md`).
  - Primärfarbe Gelb für Hauptaktionen (`bg-yellow-400 hover:bg-yellow-300`).
  - Sekundäraktionen in Lila oder Grün.
- **Hover-Effekte**: Leichtes Skalieren (`hover:scale-105`) und farbiger Schatten (`hover:shadow-purple-400/50`).

## Beispiel Button

```html
<button class="bg-yellow-400 hover:bg-yellow-300 text-black px-6 py-3 rounded-full shadow-md hover:shadow-purple-400/50 transition-transform duration-150">
  Jetzt bestellen
</button>
```

Diese Vorschläge können schrittweise in das React-Projekt integriert werden. Mittels Tailwind CSS lassen sich die Klassen direkt im Code verwenden. Falls Tailwind nicht eingesetzt wird, können die gleichen Werte in klassischen CSS-Regeln abgebildet werden.
