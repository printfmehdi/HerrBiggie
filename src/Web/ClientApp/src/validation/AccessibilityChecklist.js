import React from 'react';
import './AccessibilityChecklist.css';

const AccessibilityChecklist = () => {
  return (
    <div className="accessibility-checklist">
      <h1 className="accessibility-checklist__title">Barrierefreiheit-Checkliste</h1>
      
      <div className="accessibility-checklist__section">
        <h2 className="accessibility-checklist__section-title">Farbkontrast</h2>
        <ul className="accessibility-checklist__list">
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Text auf Hintergrund: Kontrastverhältnis mindestens 4.5:1</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Großer Text auf Hintergrund: Kontrastverhältnis mindestens 3:1</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">UI-Komponenten und Grafiken: Kontrastverhältnis mindestens 3:1</span>
          </li>
        </ul>
      </div>
      
      <div className="accessibility-checklist__section">
        <h2 className="accessibility-checklist__section-title">Tastaturzugänglichkeit</h2>
        <ul className="accessibility-checklist__list">
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Alle interaktiven Elemente sind mit der Tastatur bedienbar</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Sichtbarer Fokusindikator für alle interaktiven Elemente</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Skip-to-content Link für Tastaturbenutzer</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Logische Tab-Reihenfolge</span>
          </li>
        </ul>
      </div>
      
      <div className="accessibility-checklist__section">
        <h2 className="accessibility-checklist__section-title">Bildschirmlesegeräte</h2>
        <ul className="accessibility-checklist__list">
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Semantische HTML-Struktur</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">ARIA-Attribute wo nötig</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Alt-Text für alle Bilder</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Beschreibende Schaltflächentexte</span>
          </li>
        </ul>
      </div>
      
      <div className="accessibility-checklist__section">
        <h2 className="accessibility-checklist__section-title">Mobile Bedienbarkeit</h2>
        <ul className="accessibility-checklist__list">
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Touch-Ziele mindestens 44px × 44px</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Abstand zwischen Touch-Zielen mindestens 8px</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Visuelles Feedback bei Touch-Interaktionen</span>
          </li>
        </ul>
      </div>
      
      <div className="accessibility-checklist__section">
        <h2 className="accessibility-checklist__section-title">Reduzierte Bewegung</h2>
        <ul className="accessibility-checklist__list">
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Respektiert prefers-reduced-motion Einstellung</span>
          </li>
          <li className="accessibility-checklist__item accessibility-checklist__item--passed">
            <span className="accessibility-checklist__status">✓</span>
            <span className="accessibility-checklist__text">Keine essenziellen Informationen werden nur durch Animation vermittelt</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default AccessibilityChecklist;
