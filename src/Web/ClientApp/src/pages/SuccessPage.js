import React from 'react';

export default function SuccessPage() {
  return (
    <div className="container mt-5 text-center">
      <h1>🎉 Vielen Dank für Ihre Bestellung! 🎉</h1>
      <p>Ihre Bestellung wurde erfolgreich aufgenommen.</p>
      <a href="/products" className="btn btn-primary mt-3">
        Weiter einkaufen
      </a>
    </div>
  );
}
