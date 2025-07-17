# HerrBiggie - Mobile-First Döner Ordering Web App

## Projektübersicht

HerrBiggie ist eine moderne, mobile-first Webanwendung für die Bestellung von Döner-Produkten. Die Anwendung ermöglicht es Benutzern, das Menü anzusehen, Zutaten anzupassen, Produkte zum Warenkorb hinzuzufügen und Bestellungen aufzugeben - alles von einem Smartphone aus.

## Design-Philosophie

Das Design folgt einem minimalistischen, sauberen Ansatz mit:
- Abgerundeten Ecken und sanften Schatten
- Appetitanregenden Lebensmittelfotos
- Weichen Hintergrundtönen
- Primäre Akzentfarbe: Rot (#E63946) für Aktionsschaltflächen
- Sekundäre Farbe: Olivgrün (#2A9D8F) für Hervorhebungen

## Hauptfunktionen

1. **Menüübersicht**
   - Kategoriefilter: Döner, Pizza, Salate, Getränke
   - Produktkarten mit Bild, Name, Preis und Anpassungsoptionen

2. **Produktdetails / Zutatenanpassung**
   - Großes Produktbild
   - Beschreibung
   - Liste der Zutaten mit Umschaltern (hinzufügen/entfernen)
   - "Zum Warenkorb hinzufügen"-Schaltfläche

3. **Warenkorb**
   - Liste ausgewählter Artikel mit Menge und Preis
   - Zutatenkonfiguration sichtbar
   - Schaltflächen zum Ändern der Menge oder Entfernen
   - Preiszusammenfassung
   - "Zur Kasse"-Schaltfläche

4. **Erfolgsseite**
   - Bestätigungssymbol
   - Dankesnachricht
   - "Zurück zur Startseite"-Schaltfläche

## Technische Details

- **Responsive Design**: Optimiert für mobile Geräte mit anpassungsfähigem Layout für Tablets und Desktop
- **Barrierefreiheit**: Kontrastreiche Farben, Tastaturbedienung, Screenreader-Unterstützung
- **Animationen**: Sanfte Übergänge und Feedback-Effekte
- **Sprache**: Alle Texte in formeller, aber freundlicher deutscher Sprache

## Komponenten

- ProductCard: Wiederverwendbare Komponente für Produktanzeige
- IngredientToggleList: Komponente zur Zutatenkonfiguration
- ShoppingCartItem: Komponente für Warenkorbeinträge
- TotalPriceSummary: Komponente für Preiszusammenfassung
- Header: Responsive Kopfzeile mit Logo und Navigation
- BottomNavbar: Sticky-Navigationsleiste für mobile Geräte

## Projektstruktur

```
HerrBiggie/
├── components/         # Wiederverwendbare UI-Komponenten
│   ├── ProductCard.js
│   ├── ProductCard.css
│   ├── IngredientToggleList.js
│   ├── IngredientToggleList.css
│   ├── ShoppingCartItem.js
│   ├── ShoppingCartItem.css
│   ├── TotalPriceSummary.js
│   ├── TotalPriceSummary.css
│   ├── Header.js
│   ├── Header.css
│   ├── BottomNavbar.js
│   └── BottomNavbar.css
├── pages/              # Hauptseiten der Anwendung
│   ├── HomePage.js
│   ├── HomePage.css
│   ├── ProductDetailPage.js
│   ├── ProductDetailPage.css
│   ├── CartPage.js
│   ├── CartPage.css
│   ├── SuccessPage.js
│   └── SuccessPage.css
├── styles/             # Globale Stile
│   └── globals.css
├── services/           # Dienste für Datenverwaltung
│   └── cartService.js
├── validation/         # Validierungsdokumentation
│   ├── AccessibilityChecklist.js
│   └── AccessibilityChecklist.css
├── App.js              # Hauptanwendungskomponente
├── index.js            # Einstiegspunkt
└── style-guide.md      # Detaillierter Styleguide
```

## Installation und Ausführung

1. Klonen Sie das Repository
2. Installieren Sie die Abhängigkeiten mit `npm install`
3. Starten Sie die Entwicklungsumgebung mit `npm start`
4. Öffnen Sie http://localhost:3000 in Ihrem Browser

## Barrierefreiheit

Die Anwendung wurde auf Barrierefreiheit geprüft und erfüllt folgende Kriterien:
- Ausreichender Farbkontrast für Text und UI-Elemente
- Tastaturbedienung für alle interaktiven Elemente
- Semantische HTML-Struktur für Screenreader
- Angemessene Größe für Touch-Ziele auf mobilen Geräten
- Unterstützung für reduzierte Bewegung
