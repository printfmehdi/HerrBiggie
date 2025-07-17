import { ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog = ({ open, title, message, confirmLabel = 'OK', cancelLabel = 'Abbrechen', onConfirm, onCancel }: ConfirmDialogProps) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-neutral-800 rounded-lg p-6 w-full max-w-sm">
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <p className="text-sm mb-6">{message}</p>
        <div className="flex justify-end space-x-2">
          <button onClick={onCancel} className="btn bg-gray-200 dark:bg-neutral-700 dark:text-white text-text-dark">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} className="btn bg-red-600 text-white">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
