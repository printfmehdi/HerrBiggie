import React from 'react';

export default function SuccessPage() {
  return (
    <div className="container mt-5 text-center">
      <h1>🎉 Vielen Dank für Ihre Bestellung! 🎉</h1>
      <p>Ihre Bestellung wurde erfolgreich aufgenommen.</p>

      <div className="mt-4 d-flex justify-content-center gap-3">
        <a href="/products" className="btn btn-primary">
          Weiter einkaufen
        </a>
        <a href="/my-orders" className="btn btn-success">
          Meine Bestellungen ansehen
        </a>
      </div>
    </div>
  );
}
