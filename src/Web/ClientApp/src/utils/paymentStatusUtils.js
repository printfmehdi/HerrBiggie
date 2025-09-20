const PAYMENT_STATUS_MAP = ['Pending', 'RequiresAction', 'Processing', 'Succeeded', 'Failed', 'Canceled'];
const PAYMENT_METHOD_MAP = ['Cash', 'Card'];

export function normalizePaymentStatus(status) {
  if (status === undefined || status === null) {
    return undefined;
  }

  if (typeof status === 'number') {
    return PAYMENT_STATUS_MAP[status] ?? undefined;
  }

  return status;
}

export function normalizePaymentMethod(method) {
  if (method === undefined || method === null) {
    return undefined;
  }

  if (typeof method === 'number') {
    return PAYMENT_METHOD_MAP[method] ?? undefined;
  }

  return method;
}

export function getPaymentStatusLabel(status, method) {
  const normalizedStatus = normalizePaymentStatus(status);
  const normalizedMethod = normalizePaymentMethod(method);

  switch (normalizedStatus) {
    case 'Succeeded':
      return 'Bezahlt';
    case 'Pending':
      return normalizedMethod === 'Cash' ? 'Noch zu bezahlen' : 'Zahlung ausstehend';
    case 'RequiresAction':
      return 'Bestätigung nötig';
    case 'Processing':
      return 'Wird verarbeitet';
    case 'Failed':
      return 'Zahlung fehlgeschlagen';
    case 'Canceled':
      return 'Zahlung abgebrochen';
    default:
      return 'Unbekannt';
  }
}

export function getPaymentBadgeClass(status) {
  const normalizedStatus = normalizePaymentStatus(status);

  switch (normalizedStatus) {
    case 'Succeeded':
      return 'payment-badge--succeeded';
    case 'Failed':
    case 'Canceled':
      return 'payment-badge--failed';
    case 'Pending':
    case 'RequiresAction':
    case 'Processing':
    default:
      return 'payment-badge--pending';
  }
}

export function getPaymentStatusHint(status, method) {
  const normalizedStatus = normalizePaymentStatus(status);
  const normalizedMethod = normalizePaymentMethod(method);

  switch (normalizedStatus) {
    case 'Succeeded':
      return 'Zahlung bestätigt.';
    case 'Pending':
      return normalizedMethod === 'Cash'
        ? 'Bitte bar bei Abholung zahlen.'
        : 'Bitte Zahlung abschließen.';
    case 'RequiresAction':
      return 'Bitte folge den Schritten zur Zahlungsbestätigung.';
    case 'Processing':
      return 'Wir verarbeiten deine Zahlung. Das kann einen Moment dauern.';
    case 'Failed':
      return 'Die Zahlung ist fehlgeschlagen. Bitte versuche es erneut oder wähle eine andere Methode.';
    case 'Canceled':
      return 'Die Zahlung wurde abgebrochen. Du kannst es erneut versuchen.';
    default:
      return undefined;
  }
}

export function isPaymentCompleted(status) {
  return normalizePaymentStatus(status) === 'Succeeded';
}

export function isPaymentPending(status) {
  const normalizedStatus = normalizePaymentStatus(status);
  return normalizedStatus === 'Pending' || normalizedStatus === 'RequiresAction' || normalizedStatus === 'Processing';
}
