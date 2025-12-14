import { PaymentMethod, PaymentStatus } from '../types';

type PaymentStatusConfig = {
  label: string;
  badgeClass: string;
  description: string;
};

const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, PaymentStatusConfig> = {
  Pending: {
    label: 'Ausstehend',
    badgeClass: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100',
    description: 'Der Kunde hat die Zahlung noch nicht abgeschlossen.',
  },
  RequiresAction: {
    label: 'Aktion erforderlich',
    badgeClass: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-100',
    description: 'Der Kunde muss den Zahlvorgang noch bestätigen (z. B. 3D Secure).',
  },
  Processing: {
    label: 'In Verarbeitung',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100',
    description: 'Der Zahlungsanbieter verarbeitet die Transaktion.',
  },
  Succeeded: {
    label: 'Bezahlt',
    badgeClass: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100',
    description: 'Zahlungseingang bestätigt.',
  },
  Failed: {
    label: 'Fehlgeschlagen',
    badgeClass: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100',
    description: 'Die Zahlung konnte nicht abgeschlossen werden. Bitte Kunden kontaktieren.',
  },
  Canceled: {
    label: 'Abgebrochen',
    badgeClass: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
    description: 'Die Zahlung wurde storniert oder abgebrochen.',
  },
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  Cash: 'Barzahlung',
  Card: 'Kartenzahlung',
};

const DEFAULT_PAYMENT_STATUS: PaymentStatus = 'Pending';
const DEFAULT_PAYMENT_METHOD: PaymentMethod = 'Cash';

const getStatusConfig = (status?: PaymentStatus) =>
  PAYMENT_STATUS_CONFIG[status ?? DEFAULT_PAYMENT_STATUS] ??
  PAYMENT_STATUS_CONFIG[DEFAULT_PAYMENT_STATUS];

export const getPaymentStatusLabel = (status?: PaymentStatus): string =>
  getStatusConfig(status).label;

export const getPaymentStatusBadgeClass = (status?: PaymentStatus): string =>
  getStatusConfig(status).badgeClass;

export const getPaymentStatusDescription = (status?: PaymentStatus): string =>
  getStatusConfig(status).description;

export const getPaymentMethodLabel = (method?: PaymentMethod): string =>
  PAYMENT_METHOD_LABELS[method ?? DEFAULT_PAYMENT_METHOD] ??
  PAYMENT_METHOD_LABELS[DEFAULT_PAYMENT_METHOD];
